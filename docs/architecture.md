# Arquitectura de CaféClick

CaféClick separa la interfaz, la lógica y los datos en tres servicios que se publican por separado en la nube. Este documento describe cómo se conectan, cómo viaja un pedido y cómo se construye, prueba y publica el sistema. El [contrato de la API](api.md) detalla cada ruta.

## Vista general

```mermaid
flowchart LR
  subgraph Navegador
    W[Web Nuxt<br/>Pinia + EventSource]
  end
  subgraph Netlify
    S[Sitio estático<br/>apps/web/dist]
  end
  subgraph Render
    A[API Express<br/>contenedor Docker]
    D[(PostgreSQL 17)]
  end
  S -- HTML, JS y CSS --> W
  W -- REST con Bearer token --> A
  A -- SSE: eventos de pedidos --> W
  A -- SQL con Drizzle --> D
```

| Capa | Tecnología | Dónde se ejecuta | Responsabilidad |
| --- | --- | --- | --- |
| Web (`apps/web/`) | Nuxt 4 en modo SPA, Vue 3, Pinia, Tailwind CSS | Netlify, como sitio estático | Menú, carrito, inicio de sesión, seguimiento del cliente y panel de cocina |
| API (`apps/api/`) | Node.js 22, Express 5, TypeScript, Drizzle ORM | Render, como servicio web Docker | Reglas de negocio, sesiones, cálculo de totales, estados y eventos SSE |
| Datos (`database/`) | PostgreSQL 17, migraciones SQL versionadas | Render, como base administrada | Productos, usuarios, sesiones, pedidos y sus renglones |

La web nunca se conecta a la base. Toda lectura y escritura pasa por la API, que valida la sesión y el rol antes de tocar PostgreSQL.

## Estructura del repositorio

El proyecto es un monorepo de pnpm. Un solo `pnpm install` instala la web y la API, y el `pnpm-lock.yaml` de la raíz fija las versiones de ambas.

| Ruta | Contenido |
| --- | --- |
| `apps/api/src/products/`, `auth/`, `orders/` | Un módulo por dominio, cada uno con rutas, controlador, servicio y repositorio |
| `apps/api/src/http/` | CORS, formato de errores, `Cache-Control: no-store` y registro de solicitudes |
| `apps/api/src/database/` | Esquema de Drizzle, conexión, migrador y seeds |
| `apps/web/app/pages/` | `index` (menú), `login`, `pedido` (pedidos del cliente), `cocina/index` (panel) y `cocina/historial` |
| `apps/web/app/stores/` | Estado compartido en Pinia: `cart`, `session`, `checkout` y `orders` |
| `database/migrations/` | SQL generado por Drizzle Kit, aplicado en orden con `db:migrate` |
| `database/seeds/` | Catálogo de demostración |
| `docker/`, `compose.yaml` | Imágenes de la API y la web, y el entorno local con PostgreSQL |
| `render.yaml`, `netlify.toml`, `.github/workflows/ci.yml` | Despliegue e integración continua definidos como código |

Dentro de la API, cada módulo sigue la misma división: las **rutas** declaran el acceso por rol, el **controlador** traduce HTTP, el **servicio** aplica las reglas y el **repositorio** ejecuta las consultas. Así las reglas se prueban sin depender de Express y las consultas quedan en un solo lugar.

## Modelo de datos

```mermaid
erDiagram
  users ||--o{ sessions : "inicia"
  users ||--o{ orders : "confirma"
  orders ||--|{ order_items : "contiene"
  products ||--o{ order_items : "aparece en"
  users {
    int id PK
    text email
    text password_hash
    user_role role
  }
  sessions {
    int id PK
    text token_hash
    int user_id FK
    timestamptz expires_at
  }
  products {
    int id PK
    text name
    numeric price
    product_category category
  }
  orders {
    int id PK
    int user_id FK
    order_status status
    int version
    numeric total
    timestamptz created_at
  }
  order_items {
    int order_id FK
    int product_id FK
    int quantity
    numeric unit_price
  }
```

- **Tipos enumerados.** `user_role` (`customer`, `kitchen`), `order_status` (`pending`, `preparing`, `ready`, `delivered`) y `product_category` (`drinks`, `food`).
- **Restricciones en la base.** Las reglas `CHECK` exigen totales, precios y cantidades válidos y una `version` positiva. Las llaves foráneas impiden borrar un producto que ya aparece en un pedido. Aunque la API tuviera un error, PostgreSQL rechazaría datos inválidos.
- **Precios históricos.** `order_items.unit_price` copia el precio al confirmar el pedido y `orders.total` guarda el total cobrado. Un cambio en el catálogo no altera los pedidos anteriores.
- **Migraciones.** Cada cambio de esquema es un archivo SQL numerado. Cuando una columna nueva debía ser obligatoria sobre datos existentes, la migración la creó opcional, llenó los registros y después la volvió obligatoria (`0002_add_product_categories.sql`).

## Sesiones y roles

```mermaid
sequenceDiagram
  participant W as Web
  participant A as API
  participant D as PostgreSQL
  W->>A: POST /api/auth/login (correo y contraseña)
  A->>D: Buscar usuario y comparar con bcrypt
  A->>A: Generar token aleatorio de 32 bytes
  A->>D: Guardar SHA-256 del token, vence en 8 h (cliente) o 12 h (cocina)
  A-->>W: token, expiresAt y user (id, email, role)
  W->>A: GET /api/orders con Authorization: Bearer token
  A->>D: Buscar sesión vigente por el hash
  A-->>W: Pedidos permitidos para ese usuario y rol
```

- Las contraseñas se guardan con **bcrypt**. Un correo inexistente y una contraseña incorrecta reciben la misma respuesta `401`, y la comparación tarda lo mismo en ambos casos.
- La base guarda solo el **hash SHA-256** del token. Una copia de la base no permite usar las sesiones.
- Cambiar la contraseña o el rol de una cuenta cierra todas sus sesiones. Las sesiones vencidas de todos los usuarios se borran al arrancar la API y cada hora.
- `requireSession` responde `401` sin sesión válida y `requireRole` responde `403` si el rol no corresponde. La web también revisa el rol en cada página, pero la protección real está en la API.

## Ciclo de un pedido

```mermaid
sequenceDiagram
  participant C as Cliente (web)
  participant A as API
  participant D as PostgreSQL
  participant K as Cocina (web)
  C->>A: POST /api/orders {items}
  A->>D: Leer precios, calcular total, guardar pedido y renglones en una transacción
  A-->>C: 201 pedido pending, version 1
  A--)K: SSE order.created
  K->>A: PATCH /api/orders/:id/status {preparing}
  A->>D: UPDATE ... WHERE id = :id AND status = 'pending'
  A-->>K: 200 pedido preparing, version 2
  A--)C: SSE order.status.updated
  A--)K: SSE order.status.updated
```

- **El servidor fija el precio.** La web envía solo productos y cantidades. Cualquier total o precio que mande se ignora.
- **Una sola transacción.** El pedido y sus renglones se guardan juntos. Si algo falla, no queda nada a medias.
- **Máquina de estados.** `pending → preparing → ready → delivered`, un paso por solicitud y sin retroceso. `delivered` es definitivo.
- **Concurrencia.** El cambio de estado se aplica con un `UPDATE` condicionado al estado anterior. Si dos pantallas de cocina avanzan el mismo pedido al mismo tiempo, solo una actualización encuentra la fila y la otra recibe `409`. Cada cambio incrementa `version`.

## Tiempo real con Server-Sent Events

SSE mantiene abierta una respuesta HTTP por la que el servidor envía eventos. Se eligió sobre WebSockets porque el tiempo real solo va del servidor al navegador. Las acciones del usuario siguen viajando por REST.

1. **Ticket de un solo uso.** `EventSource` no puede enviar el encabezado `Authorization`. La web pide un ticket con su token en `POST /api/orders/stream-ticket` y abre `GET /api/orders/stream?ticket=...`. El ticket dura 60 segundos y se invalida al usarse, así el token de sesión nunca aparece en una URL.
2. **Eventos después del commit.** La API publica `order.created` y `order.status.updated` solo cuando PostgreSQL ya confirmó el cambio.
3. **Aislamiento.** Cocina recibe todos los pedidos. Cada cliente recibe únicamente los cambios de sus propios pedidos.
4. **Latido.** Cada 25 segundos el servidor envía un comentario `: keep-alive` para que los proxies no cierren la conexión por inactividad.
5. **Reconexión.** El servidor no reenvía eventos perdidos. Si la conexión cae, la web espera entre 1 y 15 segundos, pide un ticket nuevo, vuelve a consultar `GET /api/orders` y descarta cualquier pedido con una `version` menor o igual a la que ya tiene.

## Web

- **SPA estática.** Nuxt se genera con `ssr: false`, así que Netlify sirve archivos sin servidor. La regla de redirección de `netlify.toml` entrega `index.html` en cualquier ruta, por eso funcionan los enlaces directos a `/pedido` o `/cocina`.
- **Pinia.** Los stores reciben tanto respuestas REST como eventos SSE. Las vistas leen del store, así que se actualizan solas.
- **Carrito en centavos.** Los importes se suman como enteros para evitar errores de punto flotante.
- **Estados de la interfaz.** Cada vista distingue carga, error con reintento, lista vacía y datos, y ante un `409` vuelve a consultar la lista.

## Integración y despliegue

```mermaid
flowchart LR
  F[feature/cc-XX] -- PR + revisión --> Dv[develop]
  Dv -- PR de liberación --> M[main]
  F -. CI .-> G[GitHub Actions]
  Dv -. CI .-> G
  M -. CI .-> G
  M -- checks verdes --> R[Render: imagen Docker de la API]
  M --> N[Netlify: pnpm generate:web]
  R --> RS[migraciones y seeds al arrancar]
```

- **Ramas.** Una rama por issue desde `develop`, PR con revisión del otro integrante y squash merge. Para liberar, un PR de `develop` a `main`.
- **CI.** En cada PR a `develop` o `main`, y en cada push a `main`, GitHub Actions ejecuta lint, verificación de tipos, pruebas contra un servicio PostgreSQL 17, build, validación de `compose.yaml` y build de la imagen Docker.
- **Pruebas aisladas.** Cada prueba de integración crea su propia base, aplica las migraciones y la borra al terminar.
- **Render.** `render.yaml` define la API y la base. La API se publica desde `main` solo cuando pasan los checks (`autoDeployTrigger: checksPass`). Al arrancar, el contenedor aplica las migraciones pendientes y, con `SEED_ON_START=true`, carga el catálogo y las cuentas de demo. Render consulta `/api/health` para saber si la instancia está sana.
- **Netlify.** Publica `main` con `pnpm generate:web`. `NUXT_PUBLIC_API_BASE` indica la URL de la API y se incorpora al generar el sitio.
- **Secretos.** `DATABASE_URL`, `WEB_ORIGIN` y las contraseñas de demo viven en las variables de cada proveedor, nunca en el repositorio.

## Entorno local

`docker compose --env-file .env.example up --build --wait` levanta PostgreSQL, la API y la web con los mismos Dockerfiles. Para desarrollar con recarga en caliente, se inicia solo la base con `docker compose up -d --wait db` y se usa `pnpm dev`, que levanta Nuxt en el puerto 3000 y Express en el 3001. Nuxt reenvía `/api` a Express, así que en local no hace falta configurar CORS.

## Decisiones y límites conocidos

| Decisión | Motivo |
| --- | --- |
| SSE en lugar de WebSockets | Solo se necesita comunicación del servidor al navegador; SSE usa HTTP normal y reconecta con poco código |
| Ticket SSE de un solo uso | Evita poner el token de sesión en la URL, donde podría quedar en logs |
| Sesiones en PostgreSQL con hash | Permiten revocar sesiones y no exponen tokens si se filtra la base |
| Precio calculado en el servidor | El cliente no puede alterar lo que paga |
| `UPDATE` condicionado y `version` | Evitan cambios dobles y que un evento viejo reemplace datos nuevos |
| Sitio estático en Netlify | No requiere servidor para la web y separa su despliegue del de la API |

- El nombre de cada renglón se lee del catálogo actual. Si se renombra un producto, los pedidos anteriores muestran el nombre nuevo.
- En el plan gratuito, Render suspende la API sin tráfico, así que la primera solicitud puede tardar en responder. La base gratuita tiene fecha de vencimiento y debe respaldarse antes.
- El seed crea una cuenta por rol. Para probar el aislamiento entre clientes se necesita una segunda cuenta de cliente.

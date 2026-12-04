# Contrato de la API

La API de desarrollo escucha en `http://localhost:3001`. La ruta `GET /` responde con `200` y `{"message":"CaféClick API is running"}`. Este documento es el contrato final de las rutas REST y del stream SSE construidos en CC-02, CC-07, CC-08 y CC-11. Al final se indica qué pruebas verifican cada parte.

## Rutas

| Método y ruta | Acceso | Respuesta exitosa |
| --- | --- | --- |
| `GET /api/health` | Público | `200` con `{"status":"ok"}` si la API puede consultar PostgreSQL. Si falla la conexión, devuelve `503` con el error `database_unavailable`. |
| `GET /api/products` | Público | `200` con `{"products":[...]}`, ordenados por `id`. Un catálogo vacío devuelve `{"products":[]}`. |
| `POST /api/auth/login` | Público | `200` con `{"token":"...","expiresAt":"...","user":{...}}`. |
| `GET /api/auth/session` | Cliente o cocina | `200` con `{"user":{...}}` de la sesión actual. |
| `POST /api/auth/logout` | Cliente o cocina | `204` y la sesión deja de ser válida. |
| `POST /api/orders` | Cliente | `201` con `{"order":{...}}`, estado inicial `pending` y `version: 1`. |
| `GET /api/orders` | Cliente o cocina | `200` con `{"orders":[...]}`. El cliente recibe solo sus pedidos, de más reciente a más antiguo. Cocina recibe los pedidos que aún no se entregan, de más antiguo a más reciente, para atender primero al que lleva más tiempo esperando. |
| `GET /api/orders/history` | Cocina | `200` con `{"orders":[...]}`: los 100 pedidos entregados más recientes de todos los clientes, de más reciente a más antiguo. |
| `PATCH /api/orders/:id/status` | Cocina | `200` con `{"order":{...}}` después de aplicar la transición e incrementar `version`. |
| `POST /api/orders/stream-ticket` | Cliente o cocina | `201` con `{"ticket":"...","expiresAt":"..."}` de vida corta y un solo uso para abrir el stream SSE. |
| `GET /api/orders/stream?ticket=...` | Ticket SSE válido | `200` (`text/event-stream`) con eventos en tiempo real vinculados al usuario y rol del ticket consumido. |

Las rutas privadas reciben `Authorization: Bearer <token>`. Los IDs y las cantidades son enteros positivos. Los importes se expresan como cadenas decimales con dos dígitos después del punto, por ejemplo `"42.50"`, para preservar la precisión. Las fechas se envían en formato ISO 8601 y UTC.

## Sesión

Para iniciar sesión, envía el correo y la contraseña de una cuenta de demo. La API compara el correo sin espacios al inicio o al final y sin distinguir mayúsculas.

```json
{ "email": "cliente@cafeclick.test", "password": "<contraseña-de-demo>" }
```

La respuesta incluye el token, su vencimiento y el usuario. El token vence 8 horas después de iniciar sesión para los clientes y 12 horas para cocina, que cubre un turno completo. La sesión no se renueva con el uso. La web lo guarda y lo envía en `Authorization: Bearer <token>`.

```json
{
  "token": "Ws0x1Cq8E3Vd6vY9m2rTqP0kZb4LhGcN7uJfA5sKe1o",
  "expiresAt": "2026-11-21T14:30:00.000Z",
  "user": { "id": 1, "email": "cliente@cafeclick.test", "role": "customer" }
}
```

El rol es `customer` (cliente) o `kitchen` (cocina). `GET /api/auth/session` devuelve el mismo `user` y sirve para comprobar al abrir la web si el token guardado sigue vigente. `POST /api/auth/logout` revoca el token. Las respuestas de sesión llevan `Cache-Control: no-store`.

Si el correo no existe, la contraseña es incorrecta o supera 72 bytes, la API responde `401` con el código `invalid_credentials` y el mensaje "Credenciales inválidas.", sin indicar cuál dato falló. La API guarda solo el hash SHA-256 del token, así que una copia de la base de datos no permite usar las sesiones.

Si cambia la contraseña o el rol de una cuenta, la API cierra todas sus sesiones: los tokens anteriores responden `401` con `session_expired`. Las sesiones vencidas de todos los usuarios se borran al arrancar la API y después cada hora.

## Catálogo

Cada producto incluye `id`, `name`, `price` y `category`. El precio es una cadena decimal con dos dígitos. La categoría es `drinks` (bebidas) o `food` (comida) y la web la usa para agrupar el menú.

```json
{
  "products": [{ "id": 1, "name": "Café americano", "price": "42.50", "category": "drinks" }]
}
```

El catálogo de demo está en `database/seeds/` y se carga con `db:seed`. El seed solo inserta los productos cuyo nombre todavía no existe, así que puede ejecutarse varias veces sin duplicar datos ni cambiar precios ya guardados.

## Pedidos

Para confirmar un pedido, envía un arreglo de productos y cantidades. La API usa los precios almacenados en PostgreSQL y guarda el precio unitario aplicado a cada renglón.

```json
{
  "items": [{ "productId": 1, "quantity": 2 }]
}
```

Cada producto aparece una sola vez por pedido, con una cantidad entera entre 1 y 50, y un pedido admite hasta 50 productos distintos. Cualquier total, precio u otro campo que envíe la interfaz se ignora. La API recalcula el total y guarda el pedido y sus renglones en una sola transacción, así que un pedido rechazado no deja datos a medias.

La creación y la actualización devuelven el pedido completo. El listado usa la misma representación para cada pedido, dentro de `{"orders":[...]}`.

```json
{
  "order": {
    "id": 12,
    "status": "pending",
    "version": 1,
    "createdAt": "2026-11-14T18:30:00.000Z",
    "total": "85.00",
    "items": [{ "productId": 1, "name": "Café americano", "quantity": 2, "unitPrice": "42.50" }]
  }
}
```

### Precios históricos

Cada renglón guarda en `order_items.unit_price` el precio que tenía el producto al confirmar el pedido, y `orders.total` guarda el total cobrado. Si después cambia el precio en el catálogo, los pedidos anteriores conservan su precio y su total, y solo los pedidos nuevos usan el precio nuevo. El nombre de cada renglón, en cambio, se lee del catálogo actual: si se renombra un producto, los pedidos anteriores muestran el nombre nuevo. Un producto que ya aparece en algún pedido no se puede borrar, porque `order_items` lo referencia.

### Listado e historial

El cliente recibe todos sus pedidos, incluidos los entregados, así que el listado también es su historial. Los pedidos se guardan en PostgreSQL y no dependen de la sesión: al cerrar sesión y volver a entrar, el cliente recibe los mismos pedidos. Cocina deja de ver un pedido en `GET /api/orders` en cuanto pasa a `delivered`; desde ese momento aparece en `GET /api/orders/history`, que devuelve solo los 100 entregados más recientes.

### Cambios de estado

Para avanzar un pedido pendiente, cocina envía `{"status":"preparing"}` a `PATCH /api/orders/12/status`. La API usa `pending → preparing → ready → delivered`. La interfaz los muestra como pendiente, preparación, listo y entregado. Cada solicitud puede avanzar un solo estado y suma `1` a `version`. `delivered` es definitivo. El avance es atómico: si dos personas de cocina avanzan el mismo pedido al mismo tiempo, solo una solicitud se aplica y la otra recibe `409`. Las respuestas de pedidos llevan `Cache-Control: no-store`.

```http
PATCH /api/orders/12/status
Authorization: Bearer <token-de-cocina>
Content-Type: application/json

{"status":"preparing"}
```

La respuesta es `200` con el pedido actualizado (`"status":"preparing"`, `"version":2`). Un cliente que intenta cambiar un estado recibe `403`, aunque el pedido sea suyo. Intentar saltar un paso, regresar a un estado anterior o modificar un pedido entregado devuelve `409` con `invalid_transition`.

## Eventos en tiempo real (SSE)

Para abrir una conexión `EventSource` sin poner el token de sesión en la URL:

1. Solicita un ticket en `POST /api/orders/stream-ticket` con `Authorization: Bearer <token>`. El ticket es opaco, dura 60 segundos y se invalida en cuanto se usa una vez.

   ```json
   { "ticket": "f3J9q2Lw8dXk0bVn5RzTmA", "expiresAt": "2026-11-14T18:31:00.000Z" }
   ```

2. Abre `GET /api/orders/stream?ticket=<ticket>`. El servidor asocia la suscripción al usuario y rol verificados del ticket, mantiene viva la conexión con comentarios `: keep-alive` y retira al suscriptor al desconectarse.

Los eventos se emiten solo después de confirmar el cambio en PostgreSQL:

- `order.created`: se envía únicamente a suscriptores con rol `kitchen`.
- `order.status.updated`: se envía a suscriptores con rol `kitchen` y al cliente dueño del pedido.

```text
id: 12-2
event: order.status.updated
data: {"id":12,"status":"preparing","version":2,"createdAt":"2026-11-14T18:30:00.000Z","total":"85.00","items":[{"productId":1,"name":"Café americano","quantity":2,"unitPrice":"42.50"}]}
```

Cada evento lleva el pedido completo con la misma forma que la API REST. El `id` del evento es `<id del pedido>-<version>`. Otro cliente no recibe eventos de pedidos ajenos, y un cliente no recibe `order.created`, ni siquiera de sus propios pedidos: los obtiene con la respuesta de `POST /api/orders`.

### Reconexión

El servidor no guarda los eventos ya enviados ni atiende `Last-Event-ID`. Un ticket usado tampoco sirve para reconectar. Cuando se cae la conexión, el cliente debe:

1. Pedir un ticket nuevo y abrir otra vez el stream.
2. Volver a consultar `GET /api/orders` para recuperar lo que cambió mientras estaba desconectado.
3. Ignorar cualquier pedido cuya `version` sea menor o igual a la que ya tiene, para no reemplazar datos nuevos con viejos.

La web aplica estos pasos con esperas crecientes entre intentos, de 1 a 15 segundos.

## Errores

```json
{
  "error": { "code": "invalid_order", "message": "El pedido debe incluir al menos un producto." }
}
```

| HTTP | Situación |
| --- | --- |
| `400` | Carrito vacío, cantidad inválida o producto repetido (`invalid_order`). Producto inexistente (`unknown_product`). Cuerpo mal formado o estado desconocido (`invalid_request`). |
| `401` | En el login, credenciales inválidas (`invalid_credentials`). En una ruta privada, token ausente (`unauthorized`) o inválido, expirado o revocado (`session_expired`). En el stream SSE, ticket ausente, inválido, usado o expirado (`invalid_stream_ticket`). |
| `403` | La sesión es válida, pero el rol carece de acceso a la operación. El código es `forbidden`. |
| `404` | El pedido solicitado no existe (`order_not_found`). |
| `409` | El cambio de estado no corresponde al siguiente paso o el pedido ya fue entregado (`invalid_transition`). |
| `500` | Error inesperado, por ejemplo si PostgreSQL deja de responder durante una consulta. El código es `internal_error`. |
| `503` | La comprobación de PostgreSQL en `/api/health` falló. El código es `database_unavailable`. |

### Errores por ruta

| Ruta | Errores posibles |
| --- | --- |
| `POST /api/auth/login` | `400 invalid_request`, `401 invalid_credentials` |
| `GET /api/auth/session`, `POST /api/auth/logout` | `401 unauthorized`, `401 session_expired` |
| `POST /api/orders` | `400 invalid_order`, `400 unknown_product`, `400 invalid_request`, `401`, `403 forbidden` (cocina) |
| `GET /api/orders` | `401` |
| `GET /api/orders/history` | `401`, `403 forbidden` (cliente) |
| `PATCH /api/orders/:id/status` | `400 invalid_request`, `401`, `403 forbidden` (cliente), `404 order_not_found`, `409 invalid_transition` |
| `POST /api/orders/stream-ticket` | `401` |
| `GET /api/orders/stream` | `401 invalid_stream_ticket` |

Cualquier ruta que consulte PostgreSQL puede devolver `500 internal_error` si la base deja de responder.

## Cómo se verifica

Las pruebas de `apps/api/test/` corren en CI con un PostgreSQL aislado: cada prueba crea su propia base, aplica las migraciones y la borra al terminar.

| Regla | Prueba |
| --- | --- |
| Totales calculados con precios del servidor | `orders.test.ts` · *customers place orders priced by PostgreSQL, not by the client* |
| Pedido y renglones guardados, precios históricos conservados | `orders.test.ts` · *orders and their lines persist with the prices charged when they were placed* |
| Carritos inválidos rechazados sin guardar nada | `orders.test.ts` · *invalid carts and unknown products are rejected without saving anything* |
| Cada cliente ve solo sus pedidos | `orders.test.ts` · *customers only see their own orders, newest first* |
| Clientes no pueden cambiar estados | `orders.test.ts` · *order routes require a session and the right role* |
| Secuencia de estados y rechazo tras la entrega | `orders.test.ts` · *kitchen sees open orders oldest first and advances them one step at a time* y *delivered orders stay in the customer history across sessions and cannot change again* |
| Historial de cocina con solo pedidos entregados | `orders.test.ts` · *kitchen history lists delivered orders newest first and is closed to customers* |
| Cambios simultáneos aplicados una sola vez | `orders.test.ts` · *concurrent status updates only apply once* |
| Eventos solo para suscriptores autorizados | `orders-sse.test.ts` · *SSE stream enforces one-time tickets and routes post-commit order events with customer isolation* |
| Restricciones de la base y migraciones repetibles | `migrations.test.ts` |

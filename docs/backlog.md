# Backlog

Las [issues de CaféClick](https://github.com/Jorge-solis04/CafeClick/issues) registran responsables, criterios y estado. El [backlog del proyecto](../CafeClick-backlog.md) contiene el reparto original, las dependencias y los criterios de aceptación completos.

| Semana | Objetivo | Issues |
| --- | --- | --- |
| 1 | Base y primer despliegue | [CC-01](https://github.com/Jorge-solis04/CafeClick/issues/1), [CC-18](https://github.com/Jorge-solis04/CafeClick/issues/18), [CC-02](https://github.com/Jorge-solis04/CafeClick/issues/2), [CC-03](https://github.com/Jorge-solis04/CafeClick/issues/3), [CC-04](https://github.com/Jorge-solis04/CafeClick/issues/4), [CC-05](https://github.com/Jorge-solis04/CafeClick/issues/5), [CC-06](https://github.com/Jorge-solis04/CafeClick/issues/6) |
| 2 | MVP integrado | [CC-07](https://github.com/Jorge-solis04/CafeClick/issues/7), [CC-08](https://github.com/Jorge-solis04/CafeClick/issues/8), [CC-09](https://github.com/Jorge-solis04/CafeClick/issues/9), [CC-10](https://github.com/Jorge-solis04/CafeClick/issues/10), [CC-11](https://github.com/Jorge-solis04/CafeClick/issues/11), [CC-12](https://github.com/Jorge-solis04/CafeClick/issues/12) |
| 3 | Historial, calidad y entrega | [CC-13](https://github.com/Jorge-solis04/CafeClick/issues/13), [CC-14](https://github.com/Jorge-solis04/CafeClick/issues/14), [CC-15](https://github.com/Jorge-solis04/CafeClick/issues/15), [CC-16](https://github.com/Jorge-solis04/CafeClick/issues/16), [CC-17](https://github.com/Jorge-solis04/CafeClick/issues/17) |

## Estado por issue

Un PR «a `develop`» integra el trabajo de la issue. La columna «En `main`» indica el PR de liberación con el que llegó a producción.

| Issue | Responsable | PR | En `main` | Estado |
| --- | --- | --- | --- | --- |
| CC-01 · Monorepo y flujo de GitHub | Jorge | [#19](https://github.com/Jorge-solis04/CafeClick/pull/19) | [#25](https://github.com/Jorge-solis04/CafeClick/pull/25) | Integrada |
| CC-18 · Migraciones de PostgreSQL | Jorge | [#21](https://github.com/Jorge-solis04/CafeClick/pull/21) | [#25](https://github.com/Jorge-solis04/CafeClick/pull/25) | Integrada |
| CC-02 · API inicial y datos de demo | Fer | [#22](https://github.com/Jorge-solis04/CafeClick/pull/22) | [#25](https://github.com/Jorge-solis04/CafeClick/pull/25) | Integrada |
| CC-03 · Menú y carrito en Nuxt | Fer | [#23](https://github.com/Jorge-solis04/CafeClick/pull/23), [#30](https://github.com/Jorge-solis04/CafeClick/pull/30) | [#25](https://github.com/Jorge-solis04/CafeClick/pull/25), [#31](https://github.com/Jorge-solis04/CafeClick/pull/31) | Integrada |
| CC-04 · Docker Compose | Jorge | [#24](https://github.com/Jorge-solis04/CafeClick/pull/24) | [#25](https://github.com/Jorge-solis04/CafeClick/pull/25) | Integrada |
| CC-05 · CI y API en Render | Jorge | [#24](https://github.com/Jorge-solis04/CafeClick/pull/24) | [#25](https://github.com/Jorge-solis04/CafeClick/pull/25) | Integrada |
| CC-06 · Sitio en Netlify | Fer | [#26](https://github.com/Jorge-solis04/CafeClick/pull/26) | [#29](https://github.com/Jorge-solis04/CafeClick/pull/29) | Integrada |
| CC-07 · Sesiones y roles en la API | Fer | [#32](https://github.com/Jorge-solis04/CafeClick/pull/32) | [#37](https://github.com/Jorge-solis04/CafeClick/pull/37) | Integrada |
| CC-08 · Pedidos y estados en Express | Jorge | [#34](https://github.com/Jorge-solis04/CafeClick/pull/34) (junto con CC-11) | [#37](https://github.com/Jorge-solis04/CafeClick/pull/37) | Integrada |
| CC-09 · Inicio de sesión y confirmación en la web | Jorge | [#34](https://github.com/Jorge-solis04/CafeClick/pull/34) (junto con CC-11) | [#37](https://github.com/Jorge-solis04/CafeClick/pull/37) | Integrada |
| CC-10 · Panel de cocina y vista del cliente | Fer | [#36](https://github.com/Jorge-solis04/CafeClick/pull/36), [#39](https://github.com/Jorge-solis04/CafeClick/pull/39) | [#37](https://github.com/Jorge-solis04/CafeClick/pull/37), [#40](https://github.com/Jorge-solis04/CafeClick/pull/40) | Integrada |
| CC-11 · Eventos SSE desde Express | Jorge | [#34](https://github.com/Jorge-solis04/CafeClick/pull/34) | [#37](https://github.com/Jorge-solis04/CafeClick/pull/37) | Integrada |
| CC-12 · Panel y seguimiento con EventSource | Jorge | [#35](https://github.com/Jorge-solis04/CafeClick/pull/35) | [#37](https://github.com/Jorge-solis04/CafeClick/pull/37) | Integrada |
| CC-13 · Historial del cliente | Fer | [#41](https://github.com/Jorge-solis04/CafeClick/pull/41) | [#45](https://github.com/Jorge-solis04/CafeClick/pull/45) | Integrada |
| CC-14 · Pruebas de reglas y persistencia | Fer | [#42](https://github.com/Jorge-solis04/CafeClick/pull/42) | [#45](https://github.com/Jorge-solis04/CafeClick/pull/45) | Integrada |
| CC-15 · Integración, reconexión y demo | Fer | — | — | Pendiente: recorrido en URLs públicas con Jorge |
| CC-16 · Publicación automática y recuperación | Jorge | — | [#45](https://github.com/Jorge-solis04/CafeClick/pull/45) | Pendiente: evidencias de SHA, logs y respaldo |
| CC-17 · Documentación y presentación | Fer | Este PR | — | En curso |

Además del backlog, Jorge integró mejoras de interfaz en [#44](https://github.com/Jorge-solis04/CafeClick/pull/44) (rediseño del menú, carrito e historial) y el historial de cocina (`/cocina/historial` y `GET /api/orders/history`), liberados en [#45](https://github.com/Jorge-solis04/CafeClick/pull/45).

La issue [#33](https://github.com/Jorge-solis04/CafeClick/issues/33), *Ajustar el ciclo de vida de las sesiones*, salió de la revisión de CC-07. Fer la resolvió: cambiar la contraseña o el rol cierra las sesiones de la cuenta, las sesiones vencidas se limpian cada hora y cocina tiene sesiones de 12 horas.

## Contribuciones por integrante

La guía pide, por integrante, al menos dos PR sustantivos, una revisión técnica y contribuciones al código.

### Jorge (`Jorge-solis04`)

- **PR sustantivos:** [#19](https://github.com/Jorge-solis04/CafeClick/pull/19) monorepo y flujo de GitHub, [#21](https://github.com/Jorge-solis04/CafeClick/pull/21) migraciones con Drizzle, [#24](https://github.com/Jorge-solis04/CafeClick/pull/24) Docker, CI y Render, [#34](https://github.com/Jorge-solis04/CafeClick/pull/34) pedidos, estados y SSE en Express, [#35](https://github.com/Jorge-solis04/CafeClick/pull/35) tiempo real en la web, [#44](https://github.com/Jorge-solis04/CafeClick/pull/44) mejoras de interfaz.
- **Revisiones técnicas:** aprobó los PR de Fer [#23](https://github.com/Jorge-solis04/CafeClick/pull/23), [#26](https://github.com/Jorge-solis04/CafeClick/pull/26), [#30](https://github.com/Jorge-solis04/CafeClick/pull/30), [#32](https://github.com/Jorge-solis04/CafeClick/pull/32), [#36](https://github.com/Jorge-solis04/CafeClick/pull/36), [#41](https://github.com/Jorge-solis04/CafeClick/pull/41) y [#42](https://github.com/Jorge-solis04/CafeClick/pull/42).
- **Áreas:** infraestructura (monorepo, Docker, CI, Render), esquema de datos, pedidos y concurrencia, SSE en API y web, liberaciones a `main`.

### Fer (`FerGParra02`)

- **PR sustantivos:** [#22](https://github.com/Jorge-solis04/CafeClick/pull/22) API del catálogo y seeds, [#23](https://github.com/Jorge-solis04/CafeClick/pull/23) y [#30](https://github.com/Jorge-solis04/CafeClick/pull/30) menú, carrito y categorías, [#26](https://github.com/Jorge-solis04/CafeClick/pull/26) publicación en Netlify, [#32](https://github.com/Jorge-solis04/CafeClick/pull/32) sesiones y roles, [#36](https://github.com/Jorge-solis04/CafeClick/pull/36) y [#39](https://github.com/Jorge-solis04/CafeClick/pull/39) panel de cocina y seguimiento, [#41](https://github.com/Jorge-solis04/CafeClick/pull/41) historial del cliente, [#42](https://github.com/Jorge-solis04/CafeClick/pull/42) pruebas de integración y contrato de la API.
- **Revisiones técnicas:** pendiente de registrar en GitHub. <!-- EVIDENCIA: enlace a la revisión de Fer sobre un PR de Jorge -->
- **Áreas:** catálogo y seeds, autenticación, interfaz de cliente y cocina, historial, pruebas de integración, documentación y despliegue de la web.

## Evidencias de la entrega

Los espacios marcados con `EVIDENCIA` se completan con CC-15 y CC-16.

| Evidencia | Enlace o resultado |
| --- | --- |
| Recorrido cliente → cocina → historial en URLs públicas (CC-15) | <!-- EVIDENCIA: folio, capturas y consulta del total y estado --> Pendiente |
| Reconexión del cliente y aislamiento entre cuentas (CC-15) | <!-- EVIDENCIA --> Pendiente |
| Checks de GitHub Actions del PR de liberación (CC-16) | <!-- EVIDENCIA --> Pendiente |
| Deploy de Render y de Netlify con el mismo SHA (CC-16) | <!-- EVIDENCIA --> Pendiente |
| Logs, versión estable y respaldo de la base (CC-16) | <!-- EVIDENCIA --> Pendiente |
| Pruebas de integración en CI (CC-14) | [#42](https://github.com/Jorge-solis04/CafeClick/pull/42) · tabla «Cómo se verifica» de [docs/api.md](api.md#cómo-se-verifica) |

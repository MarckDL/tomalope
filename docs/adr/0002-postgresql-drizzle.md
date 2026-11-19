# ADR 0002 · PostgreSQL y Drizzle

**Estado** · Stack aceptado el 18 de noviembre de 2026. Validación operativa prevista en S4.

**Contexto** · Stock por variante, diversos medios de pago y necesidad de historial.

**Decisión** · PostgreSQL y Drizzle con SQL revisado. Reservar al crear el pedido, comprometer al verificar el pago, consumir al despachar y cerrar en entrega. Reponer tras devolución inspeccionada si el producto está apto. Usar enteros en céntimos, transacciones cortas y operaciones idempotentes.

**Alternativas** · MySQL, MongoDB, Prisma, y decremento directo por cada acción de compra.

**Consecuencias** · Requiere probar bloqueos y reintentos, y conciliar aprobación tardía o envío ya despachado. Registrar auditoría y guardar la vista económica de cada pedido.

Ver [modelo relacional](../04-base-de-datos.md).

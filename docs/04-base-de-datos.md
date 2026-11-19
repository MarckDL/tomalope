# Base de datos

Modelo relacional PostgreSQL. Los nombres del esquema son orientativos. Definir las migraciones a medida que se habiliten las funcionalidades de cada sprint.

```mermaid
erDiagram
  USER ||--o{ SESSION : inicia
  USER ||--o{ USER_ROLE : recibe
  ROLE ||--o{ USER_ROLE : asigna
  ROLE ||--o{ ROLE_PERMISSION : concede
  PERMISSION ||--o{ ROLE_PERMISSION : integra
  USER ||--o| CUSTOMER_IDENTITY : registra
  USER ||--o{ ADDRESS : guarda
  USER ||--o{ CART : posee
  CART ||--o{ CART_ITEM : contiene
```

```mermaid
erDiagram
  CATEGORY ||--o{ PRODUCT_CATEGORY : clasifica
  PRODUCT ||--o{ PRODUCT_CATEGORY : integra
  PRODUCT ||--o{ PRODUCT_IMAGE : muestra
  PRODUCT ||--|{ VARIANT : vende
  VARIANT ||--o{ VARIANT_VALUE : combina
  OPTION_VALUE ||--o{ VARIANT_VALUE : selecciona
  PRODUCT_OPTION ||--o{ OPTION_VALUE : contiene
  VARIANT ||--|| INVENTORY : controla
  VARIANT ||--o{ PRICE_HISTORY : registra
  VARIANT ||--o{ CART_ITEM : referencia
```

```mermaid
erDiagram
  USER ||--o{ ORDERS : compra
  ORDERS ||--|{ ORDER_ITEM : contiene
  VARIANT ||--o{ ORDER_ITEM : referencia
  ORDER_ITEM ||--o| STOCK_RESERVATION : reserva
  INVENTORY ||--o{ STOCK_RESERVATION : asigna
  INVENTORY ||--o{ STOCK_MOVEMENT : registra
  ORDERS ||--o{ PAYMENT : intenta
  PAYMENT o|--o{ PAYMENT_EVENT : notifica
  PAYMENT ||--o{ REFUND : devuelve
  ORDERS ||--o{ SHIPMENT : despacha
  ORDERS ||--o{ ORDER_EVENT : cambia
  ORDERS ||--o{ RETURN_REQUEST : tramita
  RETURN_REQUEST ||--|{ RETURN_ITEM : incluye
  ORDER_ITEM ||--o{ RETURN_ITEM : identifica
```

## Diccionario y restricciones

IDs de dominio `uuid`, fechas `timestamptz` en UTC, monedas `char(3)` con PEN para el lanzamiento e importes `bigint` en céntimos. La aplicación usa `bigint` o cadenas de enteros en límites de serialización y valida el rango del proveedor. Guarda el tipo de cambio o los importes en otra moneda solo si una etapa futura lo exige. Las cuentas de Better Auth conservan los tipos definidos por el esquema validado del adaptador. La FK a usuario debe usar ese mismo tipo.

| Entidad | Claves, datos e integridad |
|---|---|
| Usuarios, cuentas, sesiones, verificaciones | Identificador de usuario estable, email normalizado único y sesiones con expiración/revocación. El esquema generado por auth se revisa y se aplica con migraciones del repositorio. |
| Roles, permisos, user_roles, role_permissions | Roles propietario y cliente. Catálogo de permisos por operación. Claves compuestas en tablas puente y códigos únicos. Cambiar un rol crítico revoca sesiones o exige recálculo inmediato de permisos. |
| customer_identities | PK y FK al usuario. Tipo de documento, valor cifrado y referencia de clave. Si se aprueba unicidad, índice único sobre tipo y HMAC de valor normalizado con clave distinta de la de cifrado. Minimizar acceso y retención. |
| addresses | FK al usuario, nombres de receptor, campos postales y ubigeo según cotización. El pedido guarda una copia de los datos de entrega necesarios. |
| products, categories, product_categories | Slug único por recurso, estado borrador/publicado/archivado. Categoría padre opcional con prevención de ciclos. Puente con PK compuesta e índice en orden inverso para navegación. |
| variants, product_options, option_values, variant_values | SKU único, firma de combinación única por producto y variantes simples con firma vacía. FK compuesta que restringe valores al producto y opción correctos y unicidad de una opción por variante. Controlar publicación de combinaciones completas en la transacción. |
| product_images | Clave de objeto única, tipo y dimensiones, orden, texto alternativo y FK a producto. Variante opcional mediante FK compuesta que garantice el mismo producto. |
| inventory, stock_reservations, stock_movements | Inventario con PK/FK por variante. Enteros con `0 <= reserved <= on_hand`, disponible calculado como diferencia. Reserva con FK a línea y variante equivalente, cantidad positiva, estado y vencimiento. Movimientos append-only con deltas, motivo, referencia y clave de operación única. |
| carts, cart_items | FK al usuario autenticado e índice único parcial para carrito activo. Una línea por variante y carrito, cantidad positiva y límite configurable. El carrito se cierra al crear el pedido en la misma transacción. |
| orders, order_items, order_events | Número público opaco único, usuario, moneda, costos por rubro y copia de entrega. Línea con SKU, variante, descripción, cantidad y precio de la compra. Evento con actor, tipo, estado previo, posterior y fecha. Una transacción valida totales y redondeo. |
| price_history | FK a variante, moneda, precio, vigencias y actor. Una vigencia abierta por variante y moneda mediante índice parcial único. Actualizar precio e historial en la misma transacción. |
| payments, payment_events, refunds | Intentos por pedido. Referencia interna única, unicidad por proveedor/cuenta/identificador externo cuando existe. Eventos con clave estable según contrato, referencia opcional al intento y estado de procesamiento. Reembolsos con su propia clave y referencia a pago; validar suma contra lo capturado con bloqueo. |
| shipments, return_requests, return_items | Envío por pedido, transportista, guía y fechas. Retorno por pedido con líneas, cantidades, inspección y destino. Las FK compuestas impiden ligar una línea a otro pedido. La transacción comprueba que no se devuelve más de lo comprado. |
| idempotency_keys, audit_events | Unicidad por actor/ámbito/clave con hash de solicitud y referencia de resultado. Auditoría con actor, recurso, operación, motivo y correlación; datos sensibles excluidos. Permisos de escritura y lectura separados. |
| order_documents | FK al pedido, tipo, serie y número compuestos con identificador de emisor cuando aplique. Guardar referencia del sistema de emisión y enlaces privados si se aprueba su retención. |
| coupons, coupon_redemptions, reviews, favorites | Etapa avanzada. Código normalizado único, redención trazable por pedido, reseña ligada a autor y compra elegible, favoritos con PK usuario/producto. Ver [evolución](07-funcionalidades-avanzadas.md). |

`CHECK` valida cantidades y componentes monetarios no negativos. Las reglas entre filas se controlan con constraints compatibles y transacciones. Las FK históricas usan RESTRICT o archivo lógico. Cascade queda para filas dependientes descartables, como artículos de un carrito descartado. Proteger snapshots y evitar borrados en cascada sobre pedidos, pagos o auditoría. Indexar FK de consulta y usar `orders(user_id, created_at, id)`, `orders(status, created_at, id)`, `stock_reservations(status, expires_at)` y `payment_events(status, next_attempt_at)`. Indexar texto y filtros según planes medidos. Usar búsqueda PostgreSQL con consulta parametrizada, paginación con desempate estable y evaluación de GIN cuando convenga.

## Stock, pagos y estados

| Evento | Estado y efecto |
|---|---|
| Crear pedido | En una transacción, bloquear carrito, comprobar actor, total y cobertura, y reservar en orden estable de variantes con condición `on_hand - reserved >= cantidad`. Aumentar reservado, grabar pedido, movimientos e idempotencia. Si una línea falla, revertir todo. |
| Pago aprobado y reserva activa | Registrar verificación y pasar la reserva de temporal a comprometida, sin volver a descontar disponible. Pedido pagado queda listo para preparar. |
| Caducidad, rechazo o cancelación antes de despacho | Liberar unidades exactamente una vez cuando el resultado permita cerrar. Si el proveedor reporta estado incierto, conciliar y alertar al superar la ventana acordada. Liberar solo tras decisión explícita del vencimiento y tratar un cobro posterior como aprobación tardía. Para cancelación de pago capturado, registrar el reembolso en su propio estado. |
| Despacho | Reducir on_hand y reserved en una sola transacción y marcar reserva consumida. Disponible queda igual. Así se refleja la salida física y el stock vendible se mantiene correcto antes de la entrega. |
| Entrega | Marcar entregado y cerrar el flujo operativo. Si se cancela después de despachar, volver a sumar únicamente las unidades recibidas e inspeccionadas como aptas. |
| Pago aprobado después de liberar reserva | Consultar la fuente de verdad. Intentar reservar de nuevo atómicamente si el pedido sigue elegible y existe stock. Si no, conciliar y reembolsar según el procedimiento autorizado. Nunca despachar un pedido sin reserva consumible. |

Estados separados. Pedido: pendiente de pago, confirmado, en preparación, despachado, entregado o cancelado. Pago: iniciado, pendiente, aprobado, rechazado o anulado. Reembolso y devolución tienen registros y estados propios. Resolver notificaciones fuera de orden consultando el recurso actual y aplicando transiciones permitidas, incluidas reversión o disputa mediante flujo de excepción. Restringir a un pago aplicado al pedido, conservando cobros duplicados recibidos como excepciones para reembolso y conciliación. Asegurar que expirador y procesador de pagos se serialicen con el mismo bloqueo de pedido y reserva. Definir el vencimiento junto con el proveedor, su ventana de pago y las reglas de recuperación.

## Migraciones y protección

Generar, revisar y versionar SQL. Probar base vacía y actualización de una versión previa. Ejecutar una vez por release con rol DDL y respaldo recuperable. Para cambios incompatibles, añadir estructura, completar datos en lotes, cambiar lecturas y retirar columnas en otro release. Usar transacciones cortas bajo Read Committed con bloqueos/condiciones explícitas. Reintentar fallos transitorios con límite y backoff solo en operaciones idempotentes. Validar `EXPLAIN` con datos representativos. Restringir acceso a PII y cifrar respaldos. El rol de ejecución usa privilegios mínimos y las consultas operativas de soporte usan proyecciones enmascaradas.

Referencias · [Bloqueos en PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html) · [Aislamiento en PostgreSQL](https://www.postgresql.org/docs/current/transaction-iso.html).

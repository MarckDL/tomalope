# Arquitectura

Next.js en runtime Node con una base PostgreSQL. Las rutas públicas renderizan catálogo e información de producto y el panel funciona dentro de la misma app. El navegador consume DTO precisos. Las Server Actions validan y autorizan formularios. Los Route Handlers exponen webhooks, callback de auth y endpoints de salud. Los Server Components llaman directamente a consultas de aplicación.

```mermaid
flowchart TB
  User["Comprador o propietario"] --> Edge["HTTPS y CDN"]
  Edge --> App["Next.js en Node"]
  Pay["Pasarela"] --> App
  App --> DB["PostgreSQL"]
  App --> Media["Almacenamiento S3"]
  App --> Pay
  App --> Jobs["Tareas programadas"]
  Jobs --> DB
```

Las tareas programadas ejecutan casos de uso del mismo repositorio. En producción, el scheduler ejecuta un comando dedicado o invoca un endpoint interno autenticado. Expiración, conciliación y avisos usan operaciones reintentables y se observan por antigüedad del trabajo pendiente.

## Estructura prevista

| Ruta | Responsabilidad |
|---|---|
| `src/app/(store)/`, `src/app/(account)/`, `src/app/admin/` | Páginas, layouts, estados UI y entradas desde formularios. |
| `src/app/api/` | Entradas HTTP para auth, webhooks y salud. Enrutamiento y traducción de errores. |
| `src/modules/<modulo>/` | Dominio y casos de uso. Separar en `domain/`, `application/` e `infrastructure/` cuando la complejidad lo amerite. Exportar contratos concretos para consumo entre módulos. |
| `src/server/` | Ensamblaje de dependencias, acceso a DB y adaptadores de pasarela, correo y objetos. |
| `src/components/ui/`, `src/components/store/` | Primitivas, componentes de catálogo y checkout. |
| `db/migrations/`, `tests/integration/`, `tests/e2e/` | SQL versionado, transacciones con PostgreSQL real y recorridos navegador. |

| Módulo | Propiedad |
|---|---|
| Identidad | Cuenta, sesión, permisos, datos de perfil y comprobación de registro de DNI. |
| Catálogo | Productos, categorías, variantes, imágenes, visibilidad, precio actual e historial. |
| Inventario | Existencias, reservas, movimientos y ajustes. Expone operaciones con contexto transaccional. |
| Carrito | Selección persistida por usuario, cantidades y lectura para checkout. |
| Checkout y pedidos | Calcula total, valida cobertura, coordina reserva y crea pedido. Mantiene su historial de estados. |
| Pagos | Intentos, autenticación de eventos, conciliación y reembolsos. Publica resultados válidos al flujo de pedidos. |
| Entrega y devoluciones | Cotización inicial por zona, registros de envío y evidencias operativas de entrega y retorno. |
| Auditoría | Registro de acciones sensibles por actor, recurso, motivo y correlación. |

La capa de entrada comprueba forma, tamaño y tipos, y transforma errores conocidos a respuesta segura. Casos de uso comprueban actor, recurso, invariantes y estados. Devuelven códigos como `OUT_OF_STOCK`, `PRICE_CHANGED`, `SHIPPING_UNAVAILABLE` y `PAYMENT_PENDING`. HTTP usa 400, 401, 403/404 o 409 según contrato. Errores inesperados devuelven un identificador de correlación y conservan el detalle en logs privados saneados.

## Flujo de compra

```mermaid
sequenceDiagram
  actor C as Comprador
  participant A as Tomalope
  participant D as PostgreSQL
  participant P as Pasarela
  C->>A: Finalizar carrito
  A->>D: Crear pedido y reservar en una transacción
  A->>P: Crear sesión de pago con referencia del intento
  A-->>C: Redirigir al pago alojado
  P->>A: Notificación de pago
  A->>P: Verificar recurso e importes
  A->>D: Registrar resultado y confirmar una vez
  C->>A: Consultar estado del pedido
  A-->>C: Devolver estado actual
```

La recepción durable del evento puede preceder al procesamiento. Un fallo tras iniciar el cobro se resuelve consultando la referencia existente. La vuelta desde la pasarela muestra el estado que conoce el servidor. El proceso de expiración verifica estados inciertos y aplica las reglas para aprobación tardía de [datos](04-base-de-datos.md).

## Infraestructura y escalado

- Caché por categoría o producto para datos públicos, invalidada tras escrituras de catálogo. Stock visible puede ser orientativo. Carrito, cuenta, administración y checkout usan datos actuales y respuestas privadas sin caché compartida. Con varias réplicas, usar invalidación compartida o TTL medido.
- Objetos con claves estables, URL pública para imágenes y credenciales privadas. Usar subidas firmadas limitadas y comprobar tipo real, tamaño y dimensiones. Publicar derivados optimizados, con dimensiones reservadas en HTML. Mantener respaldos de objetos fuera del disco de la aplicación.
- Una conexión con pool por proceso. Separar conexión de ejecución y migración. Aplicar SQL versionado una vez por despliegue, con compatibilidad entre versiones. Las variables están en [.env.example](../.env.example) y sus secretos viven en el proveedor.
- Usar interfaz pequeña de pago y almacenamiento en el borde de integración. Emisión manual de comprobantes cuando el negocio la confirme. Cotizador de delivery por zonas y proveedor de correo transaccional tras evaluar costos y operación.
- Considerar worker separado si conciliación o imágenes compiten con latencia web. Evaluar búsqueda dedicada si relevancia o planes SQL medidos fallan. Evaluar API independiente si aparece un segundo cliente con ciclo propio. Separar servicios cuando haya métricas, propietarios y capacidad operativa para mantenerlos.

Referencias · [Autoalojamiento de Next.js](https://nextjs.org/docs/app/guides/self-hosting) · [Seguridad de datos en Next.js](https://nextjs.org/docs/app/guides/data-security).

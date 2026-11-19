# Funcionalidades avanzadas

P1 se considera después de estabilizar el piloto. P2 requiere evidencia de uso o alcance comercial aprobado.

| Prioridad | Funcionalidad | Dependencias y criterio de entrada |
|---|---|---|
| P1 | Cupones, reglas de promoción y campañas | Precios, checkout y datos fiscales estables. Definir vigencia, reglas de elegibilidad, límites globales y por cuenta, y concurrencia de redenciones. Guardar descuento original en el pedido. |
| P1 | Favoritos | Cuenta activa y catálogo. Evitar duplicados y ocultar productos archivados de sugerencias. |
| P1 | Reseñas y calificaciones | Cuenta, pedido entregado y moderación. Aceptar reseñas de variantes compradas. Definir edición, denuncias y visibilidad. |
| P1 | Seguimiento y notificaciones | Transportista con API estable o referencias compatibles. Mapeo de estados y preferencias para avisos adicionales. Separar correo transaccional de marketing. |
| P1 | Estadísticas y analítica comercial | Pedidos, pagos y reembolsos conciliados. Medir pedidos confirmados, ingreso neto, ticket y conversión con definiciones acordadas. |
| P1 | SEO avanzado | Catálogo indexado, consistencia de canónicas, control de facetas, sitemap, datos estructurados de producto y redirecciones de slugs. |
| P2 | Recomendaciones | Empezar con productos relacionados por categoría. Personalización requiere volumen, métricas y tratamiento de datos definido. |
| P2 | Integraciones comerciales | Facturación automatizada, ERP o transportistas adicionales cuando exista volumen y contrato. Integraciones reintentables con reconciliación. |
| P2 | Roles delegados y almacenes | Incorporar permisos de operador, stock por ubicación y asignación logística si hay personal o ubicaciones independientes. |
| P2 | Productos digitales o ventas internacionales | Requieren diseño de entrega, impuestos, moneda, logística o licencias según el producto y el destino. |
| P2 | Marketplace | Solo tras una decisión de negocio. Implica alta de vendedores, permisos por comerciante, comisiones, liquidaciones, disputa y obligaciones adicionales. |

La pasarela con Yape y tarjetas tiene prioridad P0. Pagos adicionales, reintentos más sofisticados, reportes y gestión avanzada de disputas se planifican después de obtener el flujo base.

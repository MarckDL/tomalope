# Requisitos

| ID | Prioridad | Requisito y aceptación |
|---|---|---|
| RF-01 | P0 | Visitantes e invitados pueden ver inicio, categorías, ficha, galería, precio y disponibilidad. |
| RF-02 | P0 | Búsqueda por texto, filtros por categoría, precio y atributos aplicables. Los filtros se mantienen al compartir el enlace. |
| RF-03 | P0 | Registro, verificación de correo, acceso y recuperación. El invitado solo navega. El checkout exige cuenta activa y DNI registrado. La validez del formato se distingue de la verificación de identidad. |
| RF-04 | P0 | El cliente registrado puede agregar variantes, ajustar cantidades y quitar líneas del carrito. El checkout vuelve a comprobar precio, disponibilidad y cobertura. |
| RF-05 | P0 | Checkout con dirección, método de entrega, costos desglosados y total, antes de iniciar el pago. Los destinos fuera de cobertura conservan acceso al catálogo. |
| RF-06 | P0 | Una pasarela procesa Yape y tarjetas. Tomalope confirma automáticamente el pago mediante notificación verificada y consulta autenticada. Los casos inciertos quedan para conciliación. |
| RF-07 | P0 | El cliente revisa sus pedidos y estados. El propietario registra preparación, despacho, entrega, cancelación y devoluciones. |
| RF-08 | P0 | Los propietarios crean y archivan productos, categorías, imágenes y variantes. Cada ajuste de stock requiere motivo y actor. |
| RF-09 | P0 | El propietario puede asociar la referencia de boleta, factura o nota de crédito cuando corresponda. El proceso de emisión lo confirma el negocio. |
| RF-10 | P0 | La tienda publica condiciones de envío y devolución, aviso de privacidad, canales de soporte y acceso visible al Libro de Reclamaciones. |
| RF-11 | P1 | Cupones, favoritos, reseñas verificadas, tracking por integración y analítica tienen dependencias en la [versión avanzada](07-funcionalidades-avanzadas.md). |
| RNF-01 | P0 | La concurrencia por la última unidad deja a lo sumo una reserva válida. Reintentos conservan el pedido, el pago y los movimientos sin duplicarlos. |
| RNF-02 | P0 | Sesiones revocables, MFA para propietarios, privacidad y registros de auditoría conforme al [plan de seguridad](09-seguridad.md). |
| RNF-03 | P0 | Checkout utilizable con teclado y móvil. Objetivo WCAG 2.2 AA y presupuesto de rendimiento medible. |
| RNF-04 | P0 | Copias con prueba de restauración y recuperación operativa. Metas propuestas en [producción](12-despliegue-produccion.md). |

## Decisiones comerciales pendientes

| Tema | Opciones y consecuencias | Responsable / fecha relativa |
|---|---|---|
| Cobertura nacional | Tarifas por zona y transportista simplifican el piloto. Una cotización en tiempo real amplía opciones y exige integración y manejo de indisponibilidad. Definir origen de envíos, transportista, SLA y zonas sin servicio. | Propietarios · antes de S4 |
| DNI y edad | El requisito de DNI proviene del negocio. Precisar propósito, base aplicable, retención y uso efectivo, y validar quién puede contratar. Si basta una comprobación puntual o en facturación, requiere acuerdo para ajustar RF-03. | Propietarios · antes de S3 |
| Almacenamiento | Se propone una ubicación lógica inicial. Una segunda ubicación añade reserva por almacén y reglas de asignación. | Propietarios · antes de S2 |
| Devoluciones | Confirmar tiempos por motivo, logística inversa y destino de productos inspeccionados. Las políticas deben respetar los derechos de consumo aplicables. | Propietarios · antes de S6 |
| Régimen y facturación | RUC existente. Confirmar con el responsable contable las obligaciones, tributos, datos de factura y sistema de emisión. Emisión operada y registro de referencia permiten un MVP cuando corresponda. | Propietarios · antes de S4; validación antes de S7 |
| Pago y presupuesto | Comparar habilitación de Yape, tarjetas, costos, liquidación y entorno de prueba. Confirmar presupuesto efectivo y fecha según pilotos. | Propietarios y equipo · iniciar en S1 |

Referencias peruanas · [Comprobantes electrónicos de SUNAT](https://cpe.sunat.gob.pe/informacion_general/obligados_cpe) · [Protección de datos](https://www.gob.pe/institucion/anpd/normas-legales/6554453-n-016-2024-jus) · [Libro de Reclamaciones en comercio electrónico](https://www.gob.pe/institucion/indecopi/noticias/1286430-comercios-electronicos-tambien-estan-obligados-a-contar-con-libro-de-reclamaciones-activo-y-visible).

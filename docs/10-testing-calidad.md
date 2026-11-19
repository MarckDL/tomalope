# Testing y calidad

| Nivel | Herramienta y alcance | Casos de salida |
|---|---|---|
| Unidad | Vitest para cálculos, transiciones de estados, validación y permisos de aplicación. | Límites monetarios, precio cambiado, descuento futuro y redondeo reproducible. |
| Componentes | Testing Library para formularios y estado UI. | Errores asociados a campos, modales y carga, variante agotada, navegación de teclado. |
| Integración | PostgreSQL real con migraciones, conexiones independientes y datos sintéticos. | Última unidad, reversión parcial, interbloqueo reintentable, reserva expirada concurrente con cobro, reembolso e idempotencia con monto distinto. |
| Contrato de pasarela | Fixtures saneados y sandbox del proveedor. | Firma válida e inválida, reenvío, fuera de orden, error transitorio, cuenta o moneda distinta, cancelación y pago capturado tardío. |
| Navegador | Playwright con catálogo móvil/escritorio y un adaptador controlado para CI. | Invitado navega, usuario compra, dueño despacha, otro actor carece de acceso, retorno del checkout informa pago pendiente. |
| Accesibilidad | axe-core, teclado, lector de pantalla, zoom y movimiento reducido. | Navegación y checkout sin bloqueos y meta WCAG 2.2 AA. Revisar manualmente foco, contraste, avisos y zoom. |
| Operación | Smoke, carga representativa y restauración aislada. | Checkout conserva integridad bajo ráfaga. Exportaciones restauran pedidos y medios. Tareas programadas y alertas se ejecutan. |

CI debe ejecutar lint, chequeo TypeScript, unidades, integración crítica, build y E2E en cambios de checkout y administración. Separar pruebas del proveedor de la CI de cada PR. Medir con datos representativos de unos 200 productos y carga de pedidos acordada. Primer presupuesto interno para pruebas de catálogo móvil: priorizar una imagen principal optimizada, sin saltos visibles y midiendo JS por ruta. Comparar laboratorios con capturas reproducibles. En campo usar percentil 75 con metas LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1. Antes de contar con muestra suficiente, reportar el resultado de laboratorio como tal.

Referencias · [Core Web Vitals](https://web.dev/articles/vitals?hl=es) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

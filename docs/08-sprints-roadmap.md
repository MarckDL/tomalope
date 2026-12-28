# Roadmap de implementación

Sprints de dos semanas para dos personas. La disponibilidad semanal y la fecha de salida se acuerdan al comenzar. Modelo de capacidad inicial de 7 sprints para el MVP, unas 14 semanas desde el inicio si ambos colaboran con continuidad. A tiempo parcial o con aprobaciones externas pendientes, considerar 16–20 semanas como rango de trabajo, sujeto a reestimación tras S2. Los módulos avanzados se ordenan por valor observado del piloto.

## Definición de terminado común

Cada sprint entrega PR revisado por la otra persona, historias verificadas en demo, CI verde y documentación actualizada. Los cambios de esquema prueban creación y actualización desde el esquema anterior. Se registran evidencias, riesgos y criterios pendientes. La salida comercial de S7 incorpora las puertas legales, operativas y financieras.

| Sprint | Objetivo e historias | RF y dependencias | Trabajo y entregable | Aceptación y pruebas |
|---|---|---|---|---|
| S1 · Base y acuerdos | Como equipo, quiero una app reproducible. Como propietario, quiero saber qué falta para cobrar y entregar. | RNF-02, 03 y 04. Stack aprobado. Iniciar altas de pasarela, correo y hosting. | Inicializar Git y Next, fijar versiones y scripts, PostgreSQL dev, CI, demo, prueba de auth y transacción. Validar visualmente una ficha móvil. | Segundo desarrollador reproduce build y migración. Demo usa datos sintéticos. La prueba de rol revocable y sesión se documenta. |
| S2 · Catálogo e inventario | Como visitante, quiero buscar y elegir variante. Como propietario, quiero publicar productos y ver existencias. | RF-01, RF-02, RF-08. S1, taxonomía, ejemplos de SKU e imágenes de prueba. | Modelo de catálogo, precio y stock, gestión inicial de catálogo con acceso restringido, listado, filtros, ficha y carga de imágenes. | Variantes y slugs no se duplican. UI invitada filtra y muestra datos correctos en móvil. Integración de imágenes, paginación y archivo. Si se retrasa la identidad, usar fixture de actor solo en tests y completar acceso administrativo en S3. |
| S3 · Identidad y carrito | Como comprador, quiero crear una cuenta y mantener mi carrito. Como propietario, quiero acceso con MFA. | RF-03, RF-04, RNF-02. S1–S2, correo y decisión de DNI. | Cuenta, recuperación, sesión, roles, MFA, dirección, DNI según acuerdo y carrito persistente. | Invitado navega. Otro cliente no ve el carrito ajeno. Pruebas de revocación, autorización, MFA y privacidad de campos. |
| S4 · Checkout y reservas | Como comprador, quiero saber cuánto pagaré. Como tienda, quiero evitar sobreventa. | RF-05, RNF-01. S2–S3, tarifas y zonas, tratamiento tributario del total. | Cotización, snapshots, historial, idempotencia, reserva/expiración, flujo con adaptador simulado. | Dos pedidos por la última unidad dejan uno aceptado. Repetición devuelve el mismo pedido. Escenarios de costo y zona, precio cambiado, cancelación y caducidad. |
| S5 · Pasarela | Como comprador, quiero pagar con Yape o tarjeta. Como propietario, quiero que el sistema confirme el estado. | RF-06, RNF-01 y 02. S4 y cuenta de pruebas. | Checkout alojado, eventos y consulta autenticada, deduplicación, conciliación y devolución en sandbox. | Probar éxito, rechazo, caída del proveedor, firma inválida, duplicado, reintento y aprobación tardía. Si el sandbox restringe Yape, registrar procedimiento de prueba comercial autorizada antes del lanzamiento. |
| S6 · Operación | Como cliente, quiero ver el estado. Como propietario, necesito despachar y resolver devoluciones. | RF-07, RF-08, RF-09, RF-10. S4–S5. Cobertura, devoluciones y proceso contable acordados. | Panel, auditoría, comprobantes por referencia, historial, correos, ajuste de stock y políticas públicas. | Pedido atraviesa preparación, despacho y entrega. Cancelación libera reserva y retorno inspeccionado repone stock una vez. Pruebas de permisos y totales. |
| S7 · Piloto | Como tienda, quiero poder vender y recuperar la operación ante un fallo. | Todos los P0. Infra, RUC/régimen y pasarela habilitados. | Carga inicial, revisión accesible, prueba de carga, ejercicio de restauración, salida acotada, alertas y soporte. | Smoke en producción, ejercicio de recuperación dentro de metas acordadas y compra controlada con medios aprobados. Propietarios aceptan costos, cobertura y políticas. |
| S8 · Retención | Como comprador, quiero guardar productos y recibir avisos útiles. | Flujo estable y métricas del piloto. | Favoritos, avisos y seguimiento según prioridad. | Solo el usuario accede a sus favoritos; eventos repetidos no duplican avisos; error del transportista se muestra con fallback. |
| S9 · Comercial | Como propietario, quiero probar promociones y entender el desempeño. | S7, reglas de promociones y definiciones de indicadores. | Cupones, métricas, SEO avanzado o reseñas según resultados, dividiéndolos si exceden capacidad. | Tope de cupón bajo concurrencia, pedidos históricos conservan descuentos y métricas concilian con la fuente. |

Durante S1–S2 avanzar la afiliación de la pasarela y la definición contable y logística en paralelo con el trabajo técnico. Incorpora una prueba de la ficha móvil y otra del checkout con usuarios antes de S7. Replanificar la salida si quedan pendientes que afectan el cobro, la entrega, los comprobantes o el uso del DNI.


## Verificación de S1

| Criterio | Estado y evidencia |
|---|---|
| Aplicación y entorno local | `docker compose config --quiet` validó la configuración. El 19 de noviembre se inició PostgreSQL 18.6 en la laptop con `docker compose up -d --wait postgres`. El contenedor llegó a `Healthy`. |
| Primera migración | `pnpm db:generate` confirmó que el snapshot coincide con el esquema. `pnpm db:migrate` terminó correctamente dos veces desde un volumen nuevo de PostgreSQL 18.6 en Compose. |
| Sesión, rol y MFA | Pasó en Compose la prueba de Better Auth con Drizzle. Comprobó acceso anónimo (401), propietario previo a MFA (403), desafío TOTP (401), acceso tras TOTP (200), eliminación del rol (403) y reutilización de la cookie tras cerrar sesión (401). |
| Transacción y permisos | Completaron la suite de integración otras tres pruebas en Compose. Pasaron el rollback por FK, la unicidad de la asignación con dos conexiones concurrentes y la denegación de DDL al rol de aplicación. |
| Ficha móvil | Pasaron las cuatro pruebas de Playwright en Chromium, dos por perfil (320 px y escritorio). Cubrieron galería, variante, precio, reflow, accesibilidad automática y el endpoint de salud. Falta la revisión visual manual. |
| Checks y reproducibilidad | `pnpm-lock.yaml` está presente y pasó la comprobación congelada del manifiesto (`pnpm install --frozen-lockfile --lockfile-only --offline`). Con las dependencias instaladas pasaron `pnpm lint`, `pnpm typecheck`, `pnpm test` (2 pruebas) y `pnpm build`. Next usa la API de TypeScript 5 para verificar tipos durante el build. La instalación desde un clon y los checks de CI quedan pendientes. |
| Git, revisión y CI | El repositorio local está inicializado en `main` y `origin` apunta a [MarckDL/tomalope](https://github.com/MarckDL/tomalope). CI está configurada para PR, push a `main` y ejecución manual. El commit de S1 está en `origin/main` y su [primer run de Actions](https://github.com/MarckDL/tomalope/actions/runs/44467543828) pasó. Queda reproducir build y migración desde un clon con el segundo desarrollador. |

### Verificación con cuentas del equipo

| Dependencia | Comprobación pendiente |
|---|---|
| Hosting de demo | Vincular el repo al proyecto de demo de Vercel aprobado por el equipo. Desplegar con el Node fijado y únicamente datos sintéticos. Comprobar `/api/health`, `/producto/termo-senda` y la imagen principal desde la URL del preview. Esta ficha sirve activos locales y puede publicarse sin Neon ni R2. Validar acceso y permisos de Neon y R2 por separado si se habilitan para la demo. |
| Pasarela | Desde la cuenta de pruebas del comercio, confirmar acceso a Checkout Pro, requisitos de afiliación y disponibilidad de Yape y tarjetas en Perú. Registrar cobertura de sandbox, comisiones, liquidación y alternativas si Yape no se puede simular. |
| Correo | Desde la cuenta del equipo, verificar el dominio de pruebas, SPF/DKIM, remitente y entrega de un mensaje a un buzón controlado. Registrar la evidencia sin copiar credenciales. |
| Entregas | Propietarios deben confirmar origen de despacho, zonas, transportista, tarifas y tiempos de entrega. Validar las decisiones con una cotización de ejemplo para S4. |


### Dependencias de S1

- Next.js y React (MIT) entregan App Router y la ficha. `@next/env` comparte la lectura de `.env` con la CLI de migración y la suite de integración. TypeScript (Apache-2.0), ESLint y el preset oficial de Next (MIT) comprueban tipos y reglas del framework.
- Drizzle ORM y Drizzle Kit (Apache-2.0) tipan el esquema y versionan SQL. `pg` (MIT) proporciona el pool de PostgreSQL. Better Auth y su adaptador de Drizzle (MIT) cubren el experimento con sesión y TOTP. La combinación de versiones está fijada en el manifiesto y va a validarse en Compose. [Drizzle Kit](https://orm.drizzle.team/docs/kit-overview) · [Adaptador de Better Auth](https://better-auth.com/docs/adapters/drizzle).
- Vitest (MIT) cubre unidades e integración. Playwright (Apache-2.0) ejercita la ficha en Chromium y el adaptador de axe (MPL-2.0) comprueba reglas automáticas de accesibilidad.

## Verificación de S2

| Criterio | Implementación |
|---|---|
| RF-01 y RF-02 | Portada de catálogo, fichas dinámicas, búsqueda por texto o SKU, categoría, precio y atributos de la misma variante. URL compartible y 12 resultados por página con orden estable. |
| RF-08 | Panel de propietario con Better Auth y TOTP. Altas, edición, publicación y archivo de productos, categorías y variantes. Carga y archivo de imágenes. Ajustes de stock con actor, motivo y delta en una transacción. |
| Datos | Migración aditiva S2 sobre S1 con slugs, SKU y combinaciones únicas, FK compuestas para opciones, stock consistente e historial de precio. La taxonomía inicial usa una categoría por producto. [ADR de catálogo](adr/0005-catalogo-s2.md). |
| Regresión S1 | La demo estática se abre en `/demo/termo-senda`. El endpoint de salud se conserva. Las pruebas del sprint siguen en Vitest y Playwright. [CI de S1](https://github.com/MarckDL/tomalope/actions/runs/44467543828). |

S2 declara Sharp directamente para validar y convertir imágenes, y `tsx` para ejecutar los comandos de seed y alta. Las dos versiones ya estaban resueltas en el lockfile de S1.

Verificado el 26 de diciembre en la laptop con PostgreSQL 18.6 de Compose: pasan lint, TypeScript, build, 8 unitarias, 7 de integración (incluida la de dos conexiones) y 9 de navegador en móvil emulado y escritorio (1 omitida: el panel solo se prueba en escritorio). La migración S2 se aplicó sobre un volumen que venía de S1. Pendiente: revisión de la segunda persona, prueba en un celular físico y, antes del piloto, imágenes en almacenamiento de objetos y recuperación de acceso del propietario.

## Avance de S3

Primera entrega (26 de diciembre): registro con verificación de correo, ingreso, cuenta y cierre de sesión ([diseño](superpowers/specs/2026-12-26-registro-e-ingreso-design.md)). La contraseña se crea desde el enlace del correo (Resend), lo que también sirve para recuperarla. Pendiente: direcciones, decisión del DNI, carrito persistente y códigos de respaldo del propietario.

Segunda entrega (27 de diciembre): ingreso con Google (probado en local con una cuenta real), menú de usuario en la cabecera y edición del nombre en Mi cuenta.

Tercera entrega (27 de diciembre): carrito persistente por cuenta (RF-04), con precio y disponibilidad calculados al leerlo limitado solo por el stock libre. Se agrega desde la ficha, la tarjeta o el modal. Quien no ha ingresado pasa por `/ingresar` y vuelve al producto (si crea una cuenta nueva por correo, no).

**Decisión del propietario para S4:** el stock se descuenta cuando la compra termina de procesarse; el carrito no aparta unidades. Antes de S5 hay que decidir qué pasa si dos personas pagan a la vez la última unidad (la fila de S4 preveía reservar al crear el pedido). De S3 quedan direcciones, DNI y códigos de respaldo.

Aplazado por decisión del propietario (27 de diciembre), pendiente para cerrar S3: dirección y celular en Mi cuenta (hecho en la primera entrega de S4), decisión sobre el DNI (RF-03 lo exige para comprar) y códigos de respaldo del propietario.

### S4 · primera entrega: dirección, envío y total

Cada cuenta guarda una dirección, editable en Mi cuenta y en `/comprar`, que muestra subtotal, envío y total calculados en el servidor (migración `0006`). Las tarifas son **provisionales**, tomadas de TOMALOPE: gratis desde S/ 180 en Los Olivos, Independencia, Comas y San Martín de Porres; S/ 10 en Villa María del Triunfo, Ventanilla, San Juan de Miraflores y San Juan de Lurigancho; S/ 15 en el resto de Lima y Callao; fuera, se paga al recibir. Departamento, provincia y distrito se eligen de la lista del INEI 2025 (25, 197 y 1891), validada también en el servidor; los datos vienen de `yull23/ubigeos_peru` (MIT, copia en `src/modules/shipping/`). La bolsa y la entrega siguen la estructura de la compra de Falabella: pasos Bolsa, Entrega y Pago, cabecera sin menú y resumen fijo. Esto cubre el pendiente de dirección y celular de S3.

### S4 · segunda entrega: pedidos, reserva y pago simulado

«Ir a pagar» crea el pedido con copia de precios y dirección y reserva el stock 15 minutos ([ADR 0006](adr/0006-reserva-al-pagar.md)). `/pagar/[id]` simula la pasarela (solo en local), `/pedidos` lista los pedidos propios con su historial y permite cancelar los que no se pagaron (migración `0007`). Pasaron 14 pruebas unitarias, 24 de integración (dos clientes por la última unidad, confirmación y pago repetidos, rechazo, cancelación, vencimiento, precio cambiado, pedido ajeno) y 21 de navegador.

Por decisión del propietario (28 de diciembre), S4 se cierra con tarifas provisionales: se configurarán desde el panel de administración en S6. El régimen tributario y el desglose del comprobante se confirman con el contador antes de publicar; los precios mostrados al cliente deben ser finales.

Datos de prueba (28 de diciembre): `pnpm catalog:seed` carga 23 productos en 7 categorías para revisar filtros, paginación, variantes y agotados. La carga del catálogo real sigue en S7.

Antes de activar un proveedor de correo (hoy el registro solo funciona en local):

- Verificar un dominio propio en el proveedor de correo (Resend); sin él solo llega a la cuenta del titular.
- Limpiar las cuentas que nunca se activaron.
- Configurar la IP real según el alojamiento para que el límite de intentos no se evada ni bloquee a todos.
- Guardar el rol `customer` en la misma transacción que la cuenta.

Hallazgos de la revisión del 27 de diciembre aún abiertos:

- Las opciones de variante se muestran en minúsculas («XL» aparece como «xl»): guardar el texto original y comparar en minúsculas.
- Un propietario que pierda el autenticador no tiene recuperación (códigos de respaldo pendientes).
- El restablecimiento de contraseña admite 10 caracteres también para propietarios; el alta exige 14.
- La política de contenido solo restringe marcos, `base` y objetos; ajustarla completa junto con el checkout.

# Instrucciones de desarrollo para Tomalope

## Antes de editar

- Lee [README.md](README.md), [requisitos](docs/01-requisitos.md), [arquitectura](docs/03-arquitectura.md), [convenciones](docs/14-convenciones-desarrollo.md) y la sección del [roadmap](docs/08-sprints-roadmap.md) que corresponda. Consulta los documentos de datos, seguridad, UX o despliegue según el cambio.
- Trabaja sobre una historia verificable. Inspecciona el estado local y conserva el trabajo de otras personas. Registra cambios arquitectónicos relevantes en [docs/adr](docs/adr/README.md) y actualiza el alcance en el mismo PR.
- Next.js App Router, TypeScript, PostgreSQL y Drizzle forman el monolito modular. Las páginas, acciones y rutas invocan casos de uso. El dominio desconoce React, HTTP, Drizzle y los proveedores. Las dependencias de infraestructura se conectan en el servidor.

## Seguridad y datos

- Autoriza cada operación y cada recurso del lado servidor. El cliente aporta selecciones y cantidades. El servidor calcula importes, valida DNI registrado, stock y cobertura.
- Usa transacciones de PostgreSQL para reservas, pedidos y cambios de stock. Valida idempotencia y concurrencia con una BD real. Aplica la máquina de estados y registra cada ajuste auditable.
- Las pasarelas se integran mediante checkout alojado y eventos verificados. Confirma el recurso con la API del proveedor y coteja cuenta, referencia, moneda, importe y estado. Usa sandbox, credenciales ficticias y data sintética en pruebas.
- Trata DNI, direcciones, sesiones, tokens y claves como información restringida. Mantén variables privadas en el proceso servidor. Usa identidades sin privilegio DDL en ejecución y una identidad independiente para migrar.
- Evita llamadas de red dentro de transacciones, cambios destructivos de esquema sin plan de compatibilidad y efectos duplicados al reintentar.

## Validación

Los scripts se crean en S1. Después usa `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:integration`, `pnpm test:e2e` y `pnpm build` según el alcance. Usa `pnpm db:generate` y `pnpm db:migrate` para el flujo de migraciones aprobado. Declara en el PR las pruebas ejecutadas y cualquier validación pendiente. Justifica dependencias nuevas por necesidad, mantenimiento, licencia y compatibilidad.

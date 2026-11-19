# Convenciones de desarrollo

Usar TypeScript estricto y pnpm con lockfile en Git. Fijar Node LTS y major de PostgreSQL compatibles en S1. Nombres TypeScript en inglés, tablas y columnas en `snake_case`, componentes en PascalCase y archivos funcionales en kebab-case. La interfaz y la documentación de trabajo están en español. Mantener campos persistentes con semántica explícita y mapear entre DTO y persistencia.

## Trabajo por historia

1. Referenciar ID de requisito o tarea del sprint, su alcance y aceptación. Usar rama breve por historia o cambio. Evitar dos cambios paralelos sobre la misma migración.
2. Implementar presentación, aplicación y persistencia en un mismo corte verificable cuando corresponda. Compartir lógica de negocio entre tienda y admin. Validar variantes, permisos y estados antes de persistir.
3. Abrir PR con resumen, pruebas, migraciones y efectos sobre datos reales. Solicitar revisión de la otra persona y de los propietarios para cambios comerciales. Requerir checks antes de merge y proteger la rama principal.
4. Mantener documentación viva. Actualizar el requisito, el sprint y el ADR si cambian. El borrador de un módulo en revisión comparte sus contratos con el otro desarrollador.

| Comando previsto en S1 | Uso |
|---|---|
| `pnpm dev` / `pnpm build` | Servidor local y build de producción. |
| `pnpm lint` / `pnpm typecheck` | Reglas y verificación de tipos. |
| `pnpm test` / `pnpm test:integration` / `pnpm test:e2e` | Unidades/componentes, base real y navegador. |
| `pnpm db:generate` / `pnpm db:migrate` | Generar SQL versionado y aplicarlo con rol autorizado. |

Usar fakes de proveedores en CI y sandbox para contratos. Mantener nombre, email, DNI y direcciones sintéticos identificables como tales. Añadir dependencias después de comprobar soporte, licencia, compatibilidad y beneficio. Mantener los secretos por entorno y actualizar [.env.example](../.env.example) al introducir una variable. Las migraciones aplicadas son inmutables; corregir con una migración nueva.

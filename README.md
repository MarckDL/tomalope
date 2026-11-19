# Tomalope

Tienda en línea peruana de productos físicos de distintas categorías. Tomalope compra a proveedores y vende su propio catálogo. El lanzamiento contempla envíos en Perú, stock por variante y cobro con Yape o tarjeta.

| Tema | Documentación |
|---|---|
| Contexto y requisitos | [Visión](docs/00-vision-proyecto.md) · [Requisitos](docs/01-requisitos.md) |
| Decisiones y estructura | [Comparación técnica](docs/02-comparacion-tecnologias.md) · [Arquitectura](docs/03-arquitectura.md) · [ADR](docs/adr/README.md) |
| Diseño funcional | [Base de datos](docs/04-base-de-datos.md) · [UI y UX](docs/05-diseno-ui-ux.md) · [MVP](docs/06-funcionalidades-mvp.md) · [Versión avanzada](docs/07-funcionalidades-avanzadas.md) |
| Implementación | [Sprints](docs/08-sprints-roadmap.md) · [Seguridad](docs/09-seguridad.md) · [Calidad](docs/10-testing-calidad.md) |
| Operación | [Demo y MVP de bajo costo](docs/11-despliegue-gratuito.md) · [Producción](docs/12-despliegue-produccion.md) · [Migración](docs/13-plan-migracion.md) |
| Trabajo con Codex | [AGENTS.md](AGENTS.md) · [Convenciones](docs/14-convenciones-desarrollo.md) · [Variables previstas](.env.example) |

## Ejecutar S1 en local

Se fijaron Node **24.22.1**, pnpm **10.34.7** y PostgreSQL **18.6**. Se requiere acceso al registro npm para instalar los paquetes y un daemon de Docker accesible para la base. Con fnm y Corepack en Linux:

```bash
fnm install 24.22.1
fnm use 24.22.1
corepack enable
```

El proyecto incluye `pnpm-lock.yaml`. Usa la instalación congelada en cada clon.

```bash
pnpm install --frozen-lockfile

cp -n .env.example .env
docker compose up -d --wait postgres
pnpm db:migrate
pnpm dev
```

Abre [la ficha local](http://localhost:3000/producto/termo-senda). En el modo responsive del navegador, usa un ancho de 320 o 390 px. Cambia la foto y selecciona **750 ml** para revisar el precio y **1 litro** para revisar el estado agotado. La demo usa un producto ficticio y puede verse sin iniciar PostgreSQL después de instalar las dependencias. [El endpoint de salud](http://localhost:3000/api/health) comprueba que el proceso web responde.

PostgreSQL escucha en `127.0.0.1:55432`. Si cambias ese puerto en `.env`, actualiza ambas URLs de conexión. `DATABASE_MIGRATION_URL` se usa para DDL y `DATABASE_URL` identifica al rol de ejecución. Las contraseñas de Compose y el secreto de auth corresponden al entorno sintético local. `docker compose stop postgres` detiene la base local y conserva el volumen.

## Validación

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm db:generate
pnpm db:migrate
pnpm test:integration
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

En un runner Linux sin las librerías de Chromium, usa `pnpm exec playwright install --with-deps chromium`. En CachyOS puedes probar el Chromium instalado con `env PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium pnpm test:e2e`. Playwright arranca el build en el puerto 3100. `pnpm db:generate` debe indicar que el esquema coincide con la migración. La segunda ejecución de `pnpm db:migrate` debe terminar sin volver a aplicar el SQL.

El [registro de S1](docs/08-sprints-roadmap.md#verificación-de-s1) documenta las comprobaciones locales y los criterios que siguen pendientes.

## GitHub Actions

El workflow **CI** se ejecuta con cada envío a `main` y con los pull requests. También puedes ejecutarlo desde [Actions](https://github.com/MarckDL/tomalope/actions) con **CI → Run workflow**, una vez que el archivo esté en la rama predeterminada.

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

## Ejecutar en local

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
pnpm catalog:seed
pnpm dev
```

Abre [el catálogo](http://localhost:3000). En Termo Senda, cambia la foto y selecciona **750 ml** o **1 litro** para comprobar el precio y la disponibilidad. La [demo estática de S1](http://localhost:3000/demo/termo-senda) sigue disponible sin base de datos. El comando de carga inicial usa datos sintéticos: los dos termos y 21 productos más en Joyería, Moda, Salud y belleza, Tecnología y Hogar (`scripts/demo-products.ts`), con ilustraciones generadas. Solo inserta los que faltan.

PostgreSQL escucha en `127.0.0.1:55432`. Si cambias ese puerto en `.env`, actualiza ambas URLs de conexión. `DATABASE_MIGRATION_URL` se usa para DDL y `DATABASE_URL` identifica al rol de ejecución. Las contraseñas de Compose y el secreto de auth corresponden al entorno sintético local. `docker compose stop postgres` detiene la base local y conserva el volumen.

## Cuentas de clientes

En `/registro` un comprador deja nombre y correo y recibe un enlace para crear su contraseña (`/crear-clave`); después entra en `/ingresar`. Registrar de nuevo el mismo correo envía otro enlace. Aplica antes `pnpm db:migrate`.

Para enviar correos reales, pon tu clave de [Resend](https://resend.com) en `EMAIL_API_KEY` dentro de `.env` y reinicia. Sin clave y con `APP_URL` local, el enlace aparece en la terminal (`[correo local]`).

### Ingreso con Google

En [Google Cloud Console](https://console.cloud.google.com/apis/credentials) crea un «ID de cliente de OAuth» de tipo aplicación web con la URI de redirección `http://localhost:3000/api/auth/callback/google`, y copia el ID y el secreto en `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` dentro de `.env`. Sin ellos el botón no aparece. Las cuentas de propietario no pueden entrar con Google, porque se saltaría el segundo factor.

## Panel de propietarios

Para el alta inicial desde Fish, ingresa una contraseña de 14 a 128 caracteres y añade la URI TOTP que devuelve el comando a tu aplicación de autenticación. El comando asigna el rol cuando verificas el código.

```fish
read --silent --prompt-str 'Contraseña del propietario: ' owner_password
env TOMALOPE_OWNER_PASSWORD="$owner_password" pnpm catalog:owner propietario@example.test
set -e owner_password
```

En Bash, se puede usar `read -rs owner_password`, la misma línea con `env` y después `unset owner_password`.

Si el comando indica que el correo ya está registrado, inicia sesión con el TOTP que configuraste para esa cuenta o usa otro correo para crear una cuenta de prueba nueva.

Entra a [Acceso de propietarios](http://localhost:3000/admin/acceso). Crea una categoría y un producto en borrador. Añade una variante con SKU y precio. Si necesitas atributos, escribe una opción por línea con formato `Nombre: valor`, hasta cinco. Ajusta el stock con un motivo y sube una imagen de hasta 3 MB con texto alternativo. Publica el producto y revisa el catálogo. Archívalo y comprueba que desaparece. Para publicar, se necesita una categoría activa, una variante activa y una imagen activa.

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

En un runner Linux sin las librerías de Chromium, usa `pnpm exec playwright install --with-deps chromium`. En CachyOS puedes probar el Chromium instalado con `env PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium pnpm test:e2e`. Playwright carga los productos sintéticos y arranca el build en el puerto 3100. Requiere una base local ya migrada. `pnpm db:generate` debe indicar que el esquema coincide con la migración. La segunda ejecución de `pnpm db:migrate` debe terminar sin volver a aplicar el SQL.

Consulta el [registro de S2](docs/08-sprints-roadmap.md#verificación-de-s2) para ver resultados y pendientes.

## GitHub Actions

El workflow **CI** se ejecuta con cada envío a `main` y con los pull requests. También puedes ejecutarlo desde [Actions](https://github.com/MarckDL/tomalope/actions) con **CI → Run workflow**, una vez que el archivo esté en la rama predeterminada.

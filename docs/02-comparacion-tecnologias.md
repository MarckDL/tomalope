# Comparación de tecnologías

Evaluación para dos desarrolladores, una tienda renderizada en servidor y un catálogo de aproximadamente 200 productos. Rendimiento y escala son cualitativos hasta medir el MVP. Costos de licencias corresponden a los núcleos descritos. Hosting, soporte y extensiones pueden tener precios independientes. Verificación documental · 18 de noviembre de 2026.

## Frontend

| Alternativa | Ventaja / costo técnico | Rendimiento y escala | Complejidad y compatibilidad | Licencia, mantenimiento y decisión |
|---|---|---|---|---|
| Next.js | App Router, SSR, metadatos y renderizado estático. Exige entender hidratación y caché. | Poco JS cuando los componentes son de servidor. Escala por réplicas con estrategia de invalidación. | Media. React/TS y Node; otros runtimes requieren verificar adaptador. | MIT. Fijar una versión estable soportada. **Elegido** por catálogo y panel en un despliegue. |
| React + Vite | Desarrollo ágil y control del cliente. SSR, rutas y datos requieren composición. | SPA sensible al tamaño del bundle y carga inicial. SSR posible con infraestructura propia. | Baja para SPA, media/alta para tienda SSR. React/TS, CDN o servicio Node adicional. | MIT en ambos. Más piezas que coordinar para este alcance. |
| Angular | Router, formularios, DI y SSR integrables. Aprovecha experiencia previa. | Defer, prerender e hidratación permiten optimizar. | Media. Angular/TS y SSR Node según modo; requeriría acordar cómo exponer el backend. | MIT. Framework con ciclo de versiones propio; viable si el equipo favorece su estructura. |

Fuentes · [Next.js](https://nextjs.org/docs/app) · [Vite SSR](https://vite.dev/guide/ssr.html) · [Angular SSR](https://angular.dev/best-practices/performance/ssr).

## Backend

| Alternativa | Ventaja / costo técnico | Rendimiento y escala | Complejidad y compatibilidad | Licencia, mantenimiento y decisión |
|---|---|---|---|---|
| Route Handlers + Server Actions | Acceso directo a casos de uso desde la UI y rutas HTTP donde hay contratos externos. | Una frontera HTTP menos para SSR. El backend escala con la app. | Baja/media. App Router, runtime Node, validación y permisos en cada entrada. | MIT. **Elegido** por un despliegue y un equipo pequeño; lógica portable en módulos. |
| NestJS | Módulos, DI, guards y convenciones. Mayor superficie de configuración. | Puede escalar su API y workers de forma independiente. | Media/alta con dos aplicaciones. Node/TS, adaptadores HTTP. | MIT. Candidato con API independiente o varios equipos. |
| Express | HTTP simple y flexible. Convenciones, permisos y validación dependen del equipo. | Núcleo ligero. Escala como servicio Node. | Baja para endpoints, media a medida que crece el dominio. | MIT. Viable para una integración pequeña independiente. |

Fuentes · [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) · [Seguridad de datos de Next.js](https://nextjs.org/docs/app/guides/data-security) · [NestJS](https://docs.nestjs.com/modules) · [Express](https://expressjs.com/).

## Base de datos

| Alternativa | Ventaja / costo técnico | Rendimiento y escala | Complejidad y compatibilidad | Licencia, mantenimiento y decisión |
|---|---|---|---|---|
| PostgreSQL | FK, checks, transacciones, índices parciales y texto. Requiere cuidar conexiones e índices. | Buen ajuste a pedidos e inventario. Réplicas de lectura y partición cuando se justifiquen. | Media. Drizzle y proveedores administrados; revisar extensiones al migrar. | Licencia PostgreSQL. **Elegido** por integridad y herramientas de concurrencia. |
| MySQL/InnoDB | ACID y ecosistema administrado amplio. Diferencias en DDL, colaciones y bloqueo. | Competitivo para OLTP. Escala con réplicas y ajuste de consultas. | Media. Compatible con ORM, con migraciones y driver propios. | Community GPLv2 y ofertas comerciales. Viable si el equipo domina InnoDB. |
| MongoDB | Documentos flexibles para atributos. Integridad relacional y sincronización recaen más en el modelo de aplicación. | Lecturas de agregados embebidos eficientes; transacciones multidocumento tienen costo adicional. | Media/alta para este dominio. Requiere drivers y modelado distintos. | Community SSPL y servicio Atlas con planes propios. Se conserva como referencia para dominios documentales. |

Fuentes · [PostgreSQL](https://www.postgresql.org/docs/current/explicit-locking.html) · [Licencia PostgreSQL](https://www.postgresql.org/about/licence/) · [MySQL InnoDB](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-model.html) · [MongoDB](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/).

## ORM

| Alternativa | Ventaja / costo técnico | Rendimiento y escala | Complejidad y compatibilidad | Licencia, mantenimiento y decisión |
|---|---|---|---|---|
| Drizzle | Esquema TypeScript cercano a SQL. El equipo debe entender consultas y migraciones. | Facilita revisar planes e índices. El pool y el driver determinan comportamiento. | Media. PostgreSQL con `pg` en Node y drivers alternativos sujetos a prueba. | Apache-2.0. **Elegido** para SQL y restricciones explícitas. |
| Prisma ORM | Esquema declarativo y cliente generado. Hay pasos de generación y adaptación para algunos runtimes. | Buen uso general con consultas medidas. Verificar pooling, transacciones y tamaño del cliente. | Baja/media para CRUD. Configuración extra al cambiar de runtime o driver. | Apache-2.0 en el ORM. Alternativa si la ergonomía del equipo favorece su cliente. |

Fuentes · [Drizzle](https://github.com/drizzle-team/drizzle-orm) · [Prisma](https://github.com/prisma/prisma) · [Comparación de Prisma](https://www.prisma.io/docs/orm/v7/more/comparisons/prisma-and-drizzle).

## UI

| Alternativa | Ventaja / costo técnico | Rendimiento y escala | Complejidad y compatibilidad | Licencia, mantenimiento y decisión |
|---|---|---|---|---|
| Tailwind CSS | Tokens y utilidades consistentes. Exceso de clases puede duplicar patrones. | CSS de build y sin motor de estilos en ejecución. | Media, integra con el pipeline de Next. | MIT. **Elegido** para tokens, layout y responsive. |
| shadcn/ui | Se incorpora el código de cada componente y se adapta. El equipo hereda su mantenimiento. | Importación por componente. Revisar hidratación de primitivas interactivas. | Media. React, Tailwind y primitivas según componente. | MIT en el proyecto. **Elegido** para piezas de interfaz con revisión a11y. |
| Material UI | Conjunto completo y APIs maduras. Adaptar la identidad añade trabajo de tema. | SSR y tree shaking con configuración. Medir CSS y JS del panel. | Media. React e integración SSR. | Núcleo MIT. Algunas extensiones MUI X son de pago. Alternativa para un panel con necesidades avanzadas. |
| CSS Modules | Alcance local y CSS estándar. Tokens y patrones sistemáticos requieren disciplina. | CSS estático, sin costo JS inherente. | Baja, compatible con Next. | Parte del toolchain. Complemento para estilos difíciles de expresar con utilidades. |

Fuentes · [Tailwind](https://github.com/tailwindlabs/tailwindcss) · [shadcn/ui](https://ui.shadcn.com/docs) · [MUI](https://mui.com/material-ui/).

## Animación

| Alternativa | Ventaja / costo técnico | Rendimiento y escala | Complejidad y compatibilidad | Licencia, mantenimiento y decisión |
|---|---|---|---|---|
| CSS nativo | Transiciones simples y reducción de movimiento por media query. Coordinar desmontaje requiere lógica extra. | Sin bundle extra. Favorece transform y opacity. | Baja. Navegadores objetivo y fallback estático. | Estándar web sin dependencia. **Elegido** por defecto. |
| Motion | Entrada y salida coordinada, layout y gestos en React. Añade JS. | Cargar en islas puntuales y medir INP. | Media. React, SSR con componentes de cliente. | Núcleo MIT; Motion+ opcional. Candidato para carrito y modal, si la prueba UX lo justifica. |
| GSAP | Timelines complejas y control fino. Más trabajo de integración y pruebas. | Potente en secuencias; coste JS y del DOM depende del uso. | Media/alta. Integración imperativa y cleanup. | Licencia propia. Revisar términos para el uso concreto. Reservado para necesidades editoriales futuras. |

Fuentes · [Motion y accesibilidad](https://motion.dev/docs/react-accessibility) · [GSAP Standard License](https://gsap.com/standard-license/).

## Herramientas complementarias

| Categoría | Alternativas y compromiso | Rendimiento, escala y compatibilidad | Costos, mantenimiento y selección |
|---|---|---|---|
| Iconos | Lucide frente a Heroicons. Ambas permiten usar iconos por nombre. | Importar solo iconos usados; SVG de bajo costo. React/TS. | Lucide ISC y Heroicons MIT. **Lucide** por cobertura consistente. |
| Formularios | HTML y Server Actions, React Hook Form, validación Zod o Valibot. | HTML reduce estado inicial. RHF ayuda con variantes dinámicas. Ejecutar validación autoritativa en Node. | MIT en RHF y Zod. **HTML + Zod**, RHF si formularios complejos lo requieren. |
| Autenticación | Better Auth, Auth.js, Supabase Auth. Operar sesiones propias aumenta responsabilidad. Un servicio reduce carga y añade acoplamiento. | Better Auth/Drizzle en Node. Probar sesiones y MFA en el flujo elegido. | Better Auth y Auth.js, núcleo abierto. Supabase tiene cuotas por plan. **Better Auth** sujeto a prueba de S1. |
| Estado | React, Zustand, Redux Toolkit. Los stores amplían coordinación y superficie de pruebas. | Filtros en URL, estado UI local y carrito persistido escalan por sesión. | Núcleos abiertos. **React y servidor**. Adoptar store si aparecen flujos de cliente compartidos. |
| Caché y datos | Caché de Next, TanStack Query, Redis administrado. | Priorizar lectura en servidor y catálogo público. TanStack Query facilita sincronización intensiva en cliente. Redis exige red y operación extra. | Next/TanStack Query MIT. Redis administrado depende del plan. **Next y HTTP**, medir antes de ampliar. |
| Imágenes | R2 vía API S3, Supabase Storage, Cloudinary. | CDN y variantes con dimensiones explícitas. Cloudinary facilita transformación, con costos por uso. | **R2** con objetos portables y política de caché. Mantener los originales privados. |
| Testing | Vitest/Jest, Testing Library, Playwright/Cypress, axe-core. | Vitest para unidades y Playwright para flujos reales. PostgreSQL en CI para SQL y concurrencia. | Proyectos principales de código abierto. **Vitest, Testing Library, Playwright y axe-core**. |
| Observabilidad | Logs JSON, Sentry, OpenTelemetry. | Logs y uptime cubren el arranque. Trazas con muestreo cuando la investigación lo requiera. | OTel Apache-2.0. Sentry tiene cuotas de servicio. **Logs, alertas y uptime**. |
| Seguridad | ASVS, Dependabot, escáner de secretos y WAF del proveedor. | Políticas en servidor y controles de borde complementarios. | **ASVS y análisis CI**. Revisar disponibilidad y costos según cuenta. |

Fuentes · [Lucide](https://lucide.dev/) · [Zod](https://zod.dev/) · [React Hook Form](https://react-hook-form.com/) · [Better Auth Drizzle](https://better-auth.com/docs/adapters/drizzle) · [TanStack Query](https://tanstack.com/query/latest) · [Playwright](https://playwright.dev/) · [Vitest](https://vitest.dev/) · [OpenTelemetry](https://opentelemetry.io/) · [OWASP ASVS](https://asvs.owasp.org/).

## Verificación de versiones en S1

Fijar versiones exactas de Node LTS, pnpm, Next/React, TypeScript, PostgreSQL, Drizzle y auth que se validen juntas. Revisar fecha de última release estable, política de soporte, avisos de seguridad, licencia de paquetes y adaptadores. La prueba incluye build de Node, migración desde cero, sesión revocable y barrera MFA, escritura transaccional con pool y despliegue demo. Guardar evidencia y lockfile en el mismo PR.

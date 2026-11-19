# Seguridad

Usar OWASP ASVS 5 como catálogo de controles. Mantener una matriz de evidencias por requisito aplicable antes del piloto. Priorizar control de acceso, datos personales, pagos y recuperabilidad.

| Área | Control y evidencia |
|---|---|
| Autorización | Denegación por defecto. Cada acción valida sesión, permiso y propiedad del recurso. Proteger admin y endpoints de servidor. Probar acceso directo, ids ajenos y revocación. |
| Sesión y MFA | Cookies Secure en HTTPS, HttpOnly y SameSite según flujo. Revocar al cerrar sesión o cambiar privilegios críticos. MFA de propietarios en todos los caminos, incluidos callbacks y recuperación. Verificar que métodos alternativos no omitan el segundo factor. |
| Entradas y navegador | Validación Zod en servidor, límites de tamaño, SQL parametrizado, salida escapada, CSP ajustada al checkout, HSTS tras validar HTTPS, protección de origen y CSRF. Restringir hosts de callback e imágenes. |
| Abuso y uploads | Límites por rutas y actores para acceso, recuperación, checkout y uploads. Aplicar borde y control duradero si hay varias réplicas. En subidas, verificar extensión, tamaño, tipo real y permisos. Servir derivados públicos sin permisos de escritura. |
| Pagos | Checkout alojado. Tomalope conserva referencias, estado e importes. Excluir PAN, CVV y credenciales de todos sus formularios y registros. Validar firma según contrato y confirmar por API, con reintentos, deduplicación y alerta de discrepancias. Acordar alcance PCI con adquirente/pasarela. |
| DNI y PII | Validar necesidad y base aplicable con el negocio. Recoger el mínimo, incluir aviso, cifrar el DNI si se retiene y limitar exportación, soporte y analítica. La validación de formato solo confirma forma. Acordar retención, acceso a derechos y borrado o anonimización sujetos a obligaciones aplicables. |
| Secretos y dependencias | Entornos separados, privilegio mínimo, rotación y revocación documentadas. Inventario de credenciales y escaneo en CI. Dejar secretos fuera de Git, navegador, dumps de diagnóstico y entorno de preview. Revisar vulnerabilidades sin depender de una sola herramienta. |
| Logs y auditoría | Logs JSON con correlación, resultado, latencia y recurso opaco. Ocultar DNI, datos de entrega, encabezados de auth y payloads sensibles. Auditar ajustes de stock, roles, devoluciones y cambios de estado. |
| Backups e incidentes | Copias cifradas, restauración aislada ensayada y acceso separado. En incidente, preservar evidencia, contener, rotar y reconciliar pedidos con el proveedor. Evaluar notificaciones conforme a obligaciones aplicables. |

Abrir alertas por fallo recurrente de webhooks, eventos pendientes, errores de pagos, inventario inconsistente, fallos del scheduler y backup vencido. Nombrar un propietario de incidentes antes de producción. Usar datos sintéticos para compartir errores o ejecutar pruebas fuera de producción.

Fuentes · [OWASP ASVS 5](https://asvs.owasp.org/) · [Seguridad de Next.js](https://nextjs.org/docs/app/guides/data-security) · [Better Auth MFA](https://better-auth.com/docs/plugins/2fa) · [Reglamento peruano de datos personales](https://www.gob.pe/institucion/anpd/normas-legales/6554453-n-016-2024-jus).

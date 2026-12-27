# S3 · Registro e inicio de sesión de clientes

Estado: aprobado el 26 de diciembre. Cubre la primera parte de RF-03.

**Intención.** Un comprador crea su cuenta e inicia sesión; es la base del carrito.

**Enfoques.** A) correo y contraseña con verificación (elegido: cumple RF-03). B) sin verificación: permite registrar correos ajenos. C) Google: credenciales externas fuera del plan.

**Diseño.**
- `/registro` (nombre, correo, contraseña de 10 a 128), `/ingresar`, `/cuenta` (datos y cerrar sesión). La cabecera muestra "Ingresar" o "Mi cuenta".
- No hay sesión hasta verificar el correo. Sin proveedor, el enlace se escribe en la terminal solo si `APP_URL` es local; en otro caso el registro no está disponible.
- El registro responde igual exista o no el correo. Límite de intentos en registro e ingreso.
- Cada cuenta nueva recibe el rol `customer`. El panel sigue exigiendo rol `owner` y MFA en `/admin/acceso`.

**Fuera de alcance.** Recuperar contraseña, direcciones, carrito, DNI, códigos de respaldo.

**Cambio (26 de diciembre).** El registro pide solo nombre y correo; la contraseña se crea en `/crear-clave` desde el enlace enviado por Resend. Sustituye la contraseña en el registro, porque permitía reservar correos ajenos.

**Google (26 de diciembre).** Se añade a pedido con Better Auth. Los propietarios quedan excluidos porque el segundo factor solo se exige al ingresar con contraseña.

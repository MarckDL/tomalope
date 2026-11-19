# Migración de A a B

La demo usa únicamente datos sintéticos. Si se pasa desde la demo a la primera operación, crear una base nueva, importar catálogo validado y dar de alta configuraciones reales. El siguiente procedimiento trata un origen que ya contiene ventas.

| Paso | Ejecución | Verificación |
|---|---|---|
| 1. Preparar | Crear app Node, DB compatible, secretos, alertas y tareas en B. Confirmar versiones, extensiones PostgreSQL y permisos. Proveer dominio temporal y reducir TTL del DNS con anticipación. | Latencia medida desde Perú. Salud y módulo de pagos probados en sandbox. Backup externo recuperable. |
| 2. Ensayar | `pg_dump` con versión compatible y restauración aislada. Separar roles del proveedor y recrear privilegios mínimos. Conservar nombres de objetos R2; copiar y verificar si cambia el bucket. | Conteos, integridad, totales por moneda, stock, idempotencia, estados de pago, enlaces a objetos y tiempo completo del ensayo. |
| 3. Congelar | Pausar checkout y escrituras de administración en A. Detener tareas y drenar procesadores. Mantener una ruta de webhook que conserve eventos pendientes de forma durable o responda de forma reintentable según contrato. Registrar watermark y seguir conciliando con la pasarela. | A queda de solo lectura antes del dump final. Registrar reservas abiertas y pedidos pendientes. |
| 4. Cortar | Hacer dump final consistente y restaurar B. Migrar una vez, validar y cambiar dominio, tareas y callback de pagos. Reanudar un único destino de escrituras. | Smoke de catálogo, cuenta y compra aprobada; reconciliación de eventos de ambos endpoints sin duplicar efectos. |
| 5. Observar | Supervisar errores, latencia, diferencia de ventas, emails y stock hasta acordar retiro de A. Revocar accesos viejos y mantener copia cifrada según política. | Registros de pedidos, pasarela y stock coinciden. Alertas y backups activos en B. |

## Reversión

Antes de aceptar escrituras en B, el retorno a A puede restaurar URLs y tareas si A se conserva en buen estado. Después de la primera escritura, pausar el checkout y reconciliar pedidos, pagos, eventos y reservas de B antes de habilitar otro escritor. Usar el registro de la pasarela para localizar cambios en vuelo, conservar idempotencia y verificar el punto de recuperación. Ante discrepancias, mantener compra pausada hasta validar el estado con el propietario. Definir responsable del corte, duración medida en ensayo, comunicación al cliente y criterios de salida.

El diseño usa SQL versionado, API S3, adaptadores de pagos y correo y build Node. Al comparar proveedores, confirmar acceso de exportación a DB, objetos, logs y referencias de pagos.

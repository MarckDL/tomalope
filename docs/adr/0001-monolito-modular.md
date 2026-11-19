# ADR 0001 · Monolito modular con Next.js

**Estado** · Aceptado el 18 de noviembre de 2026.

**Contexto** · Dos personas desarrollan una tienda y un panel, con interés en SSR, interfaces modernas y costos bajos.

**Decisión** · Next.js App Router y TypeScript sobre Node. Vistas, Server Actions y Route Handlers son entradas a casos de uso modulares. PostgreSQL respalda el flujo transaccional compartido.

**Alternativas** · React/Vite o Angular como tienda con NestJS/Express como API. La separación agrega un despliegue y contratos HTTP que el MVP tendría que operar.

**Consecuencias** · Ciclo de release único. El dominio conserva independencia de Next. Extraer un servicio cuando exista carga independiente medida, responsabilidad clara o contrato con otro cliente.

Ver [comparación](../02-comparacion-tecnologias.md) y [arquitectura](../03-arquitectura.md).

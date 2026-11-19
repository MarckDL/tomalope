# ADR 0004 · Entornos por etapa

**Estado** · Propuesto el 18 de noviembre de 2026.

**Decisión** · Demo con Vercel Hobby, Neon Free y R2. Cotizar piloto con hosting comercial y DB administrada. Para crecimiento, evaluar primero Render con Postgres en región común y R2.

**Alternativas** · DigitalOcean, Vercel Pro con Postgres de pago, Cloudflare Workers y VPS Hetzner. Comparar latencia desde Perú, soporte, backup y costo total.

**Consecuencias** · Usar Node, PostgreSQL y almacenamiento S3 para preservar la opción de migración. Preparar entornos y datos separados. Probar restauración antes de la primera venta.

Ver [A](../11-despliegue-gratuito.md), [B](../12-despliegue-produccion.md) y [migración](../13-plan-migracion.md).

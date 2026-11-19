# ADR 0005 · Taxonomía y medios del catálogo en S2

**Estado** · Implementado para desarrollo y demo.

**Contexto** · La primera interfaz asigna una categoría por producto. S2 requiere cargar, publicar y archivar imágenes sin credenciales externas para reproducir el flujo en Compose y CI.

**Decisión** · Una FK en productos representa la categoría activa. Las opciones y valores por variante usan relaciones compuestas del mismo producto. Guardar dos derivados WebP en PostgreSQL, separados de los metadatos de galería. Sharp valida píxeles, tamaño, decodificación y formato JPEG, PNG o WebP estático, y genera derivados de hasta 480 y 1280 px sin copiar metadatos originales. El endpoint público solo entrega derivados activos de productos publicados en categorías activas.

**Consecuencias** · Los medios se guardan con la galería en una transacción. Antes del piloto, validar el adaptador de objetos para servir medios sin cargar la base. Si se requieren varias categorías por producto, añadir la tabla puente y migrar las asignaciones existentes antes de retirar la FK directa. [ADR de despliegue](0004-despliegue.md).

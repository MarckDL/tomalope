# Diseño UI y UX

La página móvil abre con búsqueda visible y acceso a categorías. Las tarjetas priorizan foto, nombre y precio. La ficha coloca la selección de variante, la disponibilidad y la acción de compra cerca del precio. En móvil, el CTA de la ficha puede quedar anclado sin tapar contenido ni foco. En escritorio, la galería y los datos de compra se colocan en columnas. El panel usa los mismos tokens con densidad mayor.

| Token | Valor inicial y uso |
|---|---|
| Fondo y superficie | Claro `#FAFAF8` y `#FFFFFF`; oscuro `#0D0D0D` y `#1c1c1c`. Cabecera siempre negra con el logo. |
| Texto | `#111111` y secundario `#525252`; en oscuro `#FAFAFA` y `#B8B8B8`. |
| Marca y acción | Amarillo `#FFB200` con texto negro. Como texto sobre fondo claro se usa `#855800` para mantener contraste. |
| Foco y alertas | Foco `#111111` en claro y `#FFB200` en oscuro; error `#A52222`. Combinar con texto o icono. |
| Bordes | `#E5E2DA` para divisores y `#737373` para controles. Radio 8 px en controles y 16 px en cards. |
| Sombras | Ligera en tarjetas flotantes, mayor en el drawer. Reservar separación visual adicional para superficies elevadas. |
| Tipo y escala | Inter para interfaz, con fallback de sistema. 14, 16, 20, 28 y 36 px. Cuerpo 16 px y altura de línea 1,5. |
| Espacio | 4, 8, 12, 16, 24, 32, 48 y 64 px. Contenedor fluido con gutters de 16, 24 y 32 px. |

El contraste se comprueba en el componente real, incluidos hover, disabled y selección. Empezar con una columna a 320 px cuando el contenido lo pida, pasar a dos tarjetas si hay espacio, tres a partir de 768 px y cuatro desde 1200 px si el contenido y el ancho de tarjeta lo permiten. Asegurar reflow a 320 CSS px y zoom. Usar navegación semántica, enlace de salto, nombres accesibles, orden de tabulación natural y objetivos táctiles de 44 px como meta de UX.

Estilos con Tailwind CSS y componentes de shadcn/ui (`src/components/ui`), iconos Lucide. El modo oscuro sigue al sistema y puede cambiarse desde la cabecera; sus tokens están en `src/app/globals.css`. Las transiciones se desactivan con `prefers-reduced-motion`.

## Pantallas

| MVP | Avanzada |
|---|---|
| Inicio, catálogo, categorías, búsqueda, ficha y galería | Landing editorial y colecciones de campañas |
| Registro, acceso, recuperación, cuenta y direcciones | Favoritos, reseñas y preferencias de notificación |
| Carrito, checkout, vuelta del pago y detalle de pedido | Cupones, tracking en línea y personalización |
| Admin de catálogo, variantes, stock, pedidos, envíos y devoluciones | Dashboard comercial, moderación y permisos delegados |
| Políticas, soporte y Libro de Reclamaciones | Integraciones y automatización comercial |

La portada (`/`) muestra banner, tres categorías destacadas y novedades; el catálogo con búsqueda, filtros y orden vive en `/catalogo`. Cabecera con buscador y menú de categorías en toda la tienda. La disposición toma como referencia el proyecto anterior TOMALOPE, rehecha con los componentes propios. Antes de publicar: confirmar los derechos de las fotos de `public/images/portada/` y del logo, y las categorías destacadas (están fijas en `src/app/(store)/page.tsx`).

## Componentes y estados

- Botones primario, secundario y texto. Campo con etiqueta y mensaje asociado. Selector de variantes con nombre de color y talla. Tarjeta de catálogo, paginación, drawer de filtros, galería, aviso, diálogo, stepper y tabla de pedidos.
- Cada pantalla con datos define carga, vacío, error y recuperación. Búsqueda sin resultados ofrece borrar filtros. Carrito vacío vuelve al catálogo. Pago pendiente conserva el enlace al pedido. Un error de entrega conserva datos ingresados. En subida admin, mostrar formato, tamaño y progreso.
- Modales capturan y devuelven foco, cierran con Escape cuando aplica y evitan pérdida de cambios. Éxitos breves con región viva. Los errores se muestran junto al campo y en un resumen enfocable al enviar un formulario.
- Fotos consistentes con proporciones preasignadas, texto alternativo según función y variantes optimizadas. Imágenes de ficha como fuentes responsive, con prioridad para la imagen principal.

| Interacción | Comportamiento |
|---|---|
| Navegación | 120–180 ms para cambio de estado dentro de la vista. Mantener navegación inmediata y foco coherente. |
| Tarjetas | Hover discreto con transform u opacity en dispositivos con puntero. Las acciones conservan acceso táctil y de teclado. |
| Añadir al carrito | Mostrar estado pendiente, anunciar éxito solo al confirmarse y mantener el control disponible si el servidor rechaza. En error, mostrar razón y permitir reintento. |
| Menú y modal | 160–240 ms para aparición y salida. El foco se mueve en el cambio de estado, independientemente de la animación. |
| Skeleton | Igual geometría que el contenido. Shimmer suave u operación estática con reducción de movimiento. |
| Botones e imágenes | Estados hover, focus, pressed, pending y disabled. Fundido corto de galería con controles visibles y sin rotación automática. |

En `prefers-reduced-motion` eliminar desplazamientos y shimmer, mantener la retroalimentación estática y evitar montar animaciones pesadas. Probar con teclado, lector de pantalla, navegador móvil y red limitada.

Referencia · [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

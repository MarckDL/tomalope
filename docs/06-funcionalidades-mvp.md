# Funcionalidades del MVP

P0 significa necesario para el piloto comercial. Las tareas de diseño o demo pueden avanzar con datos sintéticos mientras se cierran los acuerdos comerciales.

| P0 | Alcance aceptable | Dependencias |
|---|---|---|
| Inicio y catálogo | Enlaces a categorías, fichas con galería, precio y opciones, navegación invitada, SEO básico e imágenes responsive. | Catálogo publicado e imágenes autorizadas |
| Búsqueda y filtros | Texto, categoría, precio y atributos relevantes, paginación y URL compartible. | Taxonomía y muestras de productos |
| Identidad y perfil | Registro, verificación, recuperación, sesiones revocables, direcciones y requisito de DNI para comprar. | Proceso de correo y acuerdo de tratamiento de DNI |
| Carrito | Persistencia por cuenta, cantidades, selección de variantes y stock visible. | Identidad e inventario |
| Checkout y envío | Dirección, cobertura, costo, resumen, validación autoritativa, pedido y reserva atómica. | Tarifas y política de entrega |
| Pasarela | Yape y tarjetas, checkout alojado, webhook verificado, consulta del estado, conciliación y reembolso. | Alta del comercio, proveedor aprobado, rutas de sandbox y prueba real autorizada |
| Mis pedidos y avisos | Estado, total y referencia propia. Correo transaccional de confirmación y aviso de despacho. | Autenticación, pedidos, proveedor de correo |
| Operación | Panel propietario con catálogo, precios, stock, preparación, despacho, entrega, cancelación y devolución. | Permisos, auditoría y reglas de cada estado |
| Comprobantes y políticas | Referencia de comprobante emitido por el negocio, políticas de compra y devoluciones, privacidad, soporte y Libro de Reclamaciones visible. | Confirmación contable y políticas aprobadas |

## Selección de pagos

| Candidato | Evidencia y aspectos que debe validar el comercio |
|---|---|
| **Mercado Pago Checkout Pro** | Primera opción para evaluar. Checkout alojado, tarjetas y Yape en documentación peruana, notificaciones verificables. Confirmar modalidad Orders, habilitación efectiva por cuenta, comisiones, acreditación, reembolsos, contracargos y pruebas disponibles para Yape. |
| CulqiOnline | Documenta órdenes de billetera, Culqi Checkout y webhooks. Confirmar flujo de tarjeta y Yape elegible para esta cuenta, recuperación por referencia y autenticación de eventos en el producto elegido. |
| Izipay Online | Publica soporte técnico para código Yape, tarjetas y notificaciones. Confirmar modalidad alojada, conciliación, reembolso, modalidad de autenticación y condiciones de afiliación. |

Elegir un proveedor en S1–S2 tras confirmar soporte de los dos medios y validar en S5. Comparar tarifas vigentes por método y ticket, impuestos, costo por devolución, plazos de acreditación, soporte y límites. Registrar cotizaciones de la cuenta antes de contratar. Separar credenciales y dominios de pruebas y producción. Usar un adaptador pequeño con iniciar checkout, obtener estado, verificar evento y solicitar o consultar devolución. Si falla el llamado al proveedor tras emitir una solicitud, conservar la referencia existente y consultar su estado antes de reintentar.

La verificación se automatiza. El webhook entra a una bandeja durable, se valida según contrato y se confirma el recurso por API autenticada. Tomalope coteja titular de cuenta, referencia de pedido, estado, moneda y total. Los dueños atienden discrepancias, reembolsos y casos de acreditación tardía. El retorno del navegador permite consultar el estado sin otorgar autoridad para cambiarlo.

Fuentes · [Mercado Pago Checkout Pro](https://www.mercadopago.com.pe/developers/es/docs/checkout-pro-orders/overview) · [Webhooks Mercado Pago](https://www.mercadopago.com.pe/developers/es/docs/checkout-pro-orders/resources/notifications/webhooks) · [Culqi billeteras](https://docs.culqi.com/es/documentacion/pagos-online/ordenes-de-pago/billetera-moviles/) · [Comisión Culqi publicada](https://ayuda.culqi.com/portal/es/kb/articles/cual-es-la-comision-de-culqionline) · [Izipay Yape](https://developers.izipay.pe/products/pay-with-yape-code/) · [Izipay tarjetas](https://developers.izipay.pe/products/pay-with-card/) · [Izipay notificaciones](https://developers.izipay.pe/notifications/).

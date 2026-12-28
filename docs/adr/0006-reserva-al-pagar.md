# ADR 0006 · Reserva al pasar a pagar y descuento al aprobar el pago

**Estado** · Implementado en S4 con pago simulado. Ajusta el [ADR 0002](0002-postgresql-drizzle.md).

**Contexto** · El propietario pidió que el carrito no aparte unidades y que el stock se descuente cuando la compra termina. Sin ninguna reserva, dos personas podrían pagar la última unidad.

**Decisión** · Al pulsar «Ir a pagar» se crea el pedido y se suma a `reserved` durante 15 minutos. El pago aprobado descuenta `on_hand` y `reserved` y registra el movimiento de stock (antes: consumir al despachar). Cancelar o vencer devuelve la reserva. Cada cliente tiene como máximo un pedido por pagar; confirmar lo mismo devuelve ese pedido. El carrito conserva sus líneas hasta que se paga.

**Alternativas** · Descontar solo al aprobar, sin reserva: obliga a devolver dinero cuando dos pagan a la vez. Apartar desde el carrito: quita cupo a otros compradores.

**Consecuencias** · Las reservas vencidas se liberan al operar con pedidos y con un temporizador del servidor; un hosting sin servidor permanente necesitará una tarea programada. Con una pasarela real hay que conciliar el pago aprobado después de vencida la reserva. La pasarela simulada solo responde cuando `APP_URL` es local.

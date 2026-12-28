export const STATUS = { pending: "Pendiente de pago", paid: "Pagado", cancelled: "Cancelado", expired: "Vencido" };
export const EVENT: Record<string, string> = { created: "Pedido creado y productos reservados", rejected: "Pago rechazado", paid: "Pago aprobado", cancelled: "Pedido cancelado", expired: "Venció el tiempo para pagar" };
export const dateTime = (date: Date) => new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", dateStyle: "medium", timeStyle: "short" }).format(date);

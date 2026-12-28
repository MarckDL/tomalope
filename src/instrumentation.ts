// Libera las reservas vencidas aunque nadie esté comprando.
// shortcut: temporizador en el proceso; en un hosting sin servidor permanente hará falta una tarea programada.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.DATABASE_URL) {
    const { getDatabase } = await import("./server/db/runtime");
    const { releaseExpired } = await import("./modules/orders/orders");
    setInterval(() => void releaseExpired(getDatabase()).catch((error) => console.error("No se liberaron reservas", error)), 60_000).unref();
  }
}

"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CatalogError } from "@/modules/catalog/application/input";
import { cancelOrder, createOrder, OrderError, payOrder } from "@/modules/orders/orders";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth, isLocalSite } from "@/server/owner-auth";

async function run<T>(change: (userId: string) => Promise<T>): Promise<{ value: T } | { error: string }> {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar?volver=/carrito");
  try {
    const value = await change(session.user.id);
    revalidatePath("/", "layout");
    return { value };
  } catch (error) {
    if (error instanceof OrderError || error instanceof CatalogError) return { error: error.message };
    console.error("No se pudo cambiar el pedido", error);
    return { error: "No se pudo completar. Intenta otra vez." };
  }
}

export async function confirmOrder(seenTotal: number) {
  const result = await run((userId) => createOrder(getDatabase(), userId, seenTotal));
  if ("error" in result) return result;
  redirect(`/pagar/${result.value}`);
}

export async function simulatePayment(orderId: string, approved: boolean) {
  // La pasarela simulada solo existe en la tienda local: publicada, no aprueba nada.
  if (!isLocalSite()) return { error: "El pago en línea todavía no está disponible." };
  const result = await run((userId) => payOrder(getDatabase(), userId, orderId, approved));
  if ("error" in result) return result;
  if (result.value === "paid") redirect(`/pedidos/${orderId}`);
  return { error: result.value === "rejected" ? "El pago fue rechazado. Tu reserva sigue activa: intenta otra vez." : "Este pedido ya no se puede pagar." };
}

export async function cancel(orderId: string) {
  const result = await run((userId) => cancelOrder(getDatabase(), userId, orderId));
  if ("error" in result) return result;
  redirect(`/pedidos/${orderId}`);
}

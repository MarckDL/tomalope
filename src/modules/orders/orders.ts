import { and, asc, desc, eq, lte, sql } from "drizzle-orm";
import type { Database } from "../../server/db/connection";
import { lockCart, readCart } from "../cart/cart";
import { cart, cartItem } from "../cart/schema";
import { identifier } from "../catalog/application/input";
import { inventory, stockMovement } from "../catalog/infrastructure/schema";
import { readAddress } from "../shipping/address";
import { shippingQuote } from "../shipping/quote";
import { districtsOf } from "../shipping/ubigeo";
import { order, orderEvent, orderItem } from "./schema";

export class OrderError extends Error {}

export const HOLD_MINUTES = 15;
type Order = typeof order.$inferSelect;
const unknown = () => new OrderError("No encontramos ese pedido.");

const itemsOf = (db: Database, orderId: string) =>
  db.select().from(orderItem).where(eq(orderItem.orderId, orderId)).orderBy(asc(orderItem.variantId));

/** Cierra un pedido por pagar y devuelve sus unidades. Quien llama ya bloqueó la fila del pedido. */
async function release(tx: Database, orderId: string, status: "cancelled" | "expired", actorId: string | null) {
  // Siempre en orden de variante, para que dos transacciones no se bloqueen entre sí.
  for (const item of await itemsOf(tx, orderId)) {
    await tx.update(inventory).set({ reserved: sql`${inventory.reserved} - ${item.quantity}` }).where(eq(inventory.variantId, item.variantId));
  }
  await tx.update(order).set({ status }).where(eq(order.id, orderId));
  await tx.insert(orderEvent).values({ orderId, kind: status, actorId });
}

export async function releaseExpired(db: Database) {
  // Un pedido por transacción: así no se retienen varios a la vez.
  while (await db.transaction(async (tx) => {
    const [row] = await tx.select({ id: order.id }).from(order)
      .where(and(eq(order.status, "pending"), lte(order.expiresAt, sql`now()`))).limit(1).for("update", { skipLocked: true });
    if (row) await release(tx, row.id, "expired", null);
    return Boolean(row);
  }));
}

/**
 * Crea el pedido y aparta el stock. `seenTotal` es el total que vio el cliente: solo sirve para
 * rechazar si cambió; los importes se calculan aquí. Repetir la llamada devuelve el mismo pedido.
 */
export async function createOrder(db: Database, userId: string, seenTotal: unknown) {
  await releaseExpired(db);
  return db.transaction(async (tx) => {
    await lockCart(tx, userId);
    const { lines, subtotal } = await readCart(tx, userId);
    if (!lines.length) throw new OrderError("Tu bolsa está vacía.");
    const problem = lines.find((line) => line.problem);
    if (problem) throw new OrderError(`${problem.name}: ${problem.problem}`);
    const address = await readAddress(tx, userId);
    if (!address || !districtsOf(address.department, address.province).includes(address.district)) throw new OrderError("Guarda tu dirección de entrega.");
    const shipping = shippingQuote(address, subtotal);
    if (seenTotal !== subtotal + shipping.cents) throw new OrderError("El total cambió. Revísalo y vuelve a confirmar.");

    const items = lines.map((line) => ({ variantId: line.variantId, name: line.name, options: line.options, quantity: line.quantity, price: line.price }))
      .sort((a, b) => a.variantId.localeCompare(b.variantId));
    const [pending] = await tx.select().from(order).where(and(eq(order.userId, userId), eq(order.status, "pending"))).for("update");
    if (pending) {
      const held = await itemsOf(tx, pending.id);
      const same = pending.subtotal === subtotal && pending.shipping === shipping.cents
        && Object.entries(address).every(([key, value]) => pending.address[key as keyof typeof address] === value)
        && held.length === items.length && held.every((item, i) => item.variantId === items[i].variantId && item.quantity === items[i].quantity && item.price === items[i].price);
      if (same) return pending.id;
      await release(tx, pending.id, "cancelled", userId);
    }

    for (const item of items) {
      const [ok] = await tx.update(inventory).set({ reserved: sql`${inventory.reserved} + ${item.quantity}` })
        .where(and(eq(inventory.variantId, item.variantId), sql`${inventory.onHand} - ${inventory.reserved} >= ${item.quantity}`))
        .returning({ id: inventory.variantId });
      if (!ok) throw new OrderError(`${item.name}: ya no quedan suficientes unidades.`);
    }
    const [{ id }] = await tx.insert(order).values({
      userId, address, subtotal, shipping: shipping.cents, shippingLabel: shipping.label,
      expiresAt: sql`now() + make_interval(mins => ${HOLD_MINUTES})`,
    }).returning({ id: order.id });
    await tx.insert(orderItem).values(items.map((item) => ({ ...item, orderId: id })));
    await tx.insert(orderEvent).values({ orderId: id, kind: "created", actorId: userId });
    return id;
  });
}

/** Bloquea un pedido propio; el dueño sale de la sesión, así que uno ajeno no existe. */
async function lockOrder(tx: Database, userId: string, orderId: unknown): Promise<Order> {
  const [row] = await tx.select().from(order).where(and(eq(order.id, identifier(orderId)), eq(order.userId, userId))).for("update");
  if (!row) throw unknown();
  return row;
}

/** Resultado del pago. Solo un pago aprobado descuenta stock; repetirlo no lo descuenta dos veces. */
export function payOrder(db: Database, userId: string, orderId: unknown, approved: boolean) {
  return db.transaction(async (tx): Promise<"paid" | "rejected" | "expired"> => {
    await lockCart(tx, userId);
    const row = await lockOrder(tx, userId, orderId);
    if (row.status === "paid") return "paid";
    if (row.status !== "pending") return "expired";
    if (row.expiresAt.getTime() <= Date.now()) {
      await release(tx, row.id, "expired", null);
      return "expired";
    }
    if (!approved) {
      await tx.insert(orderEvent).values({ orderId: row.id, kind: "rejected", actorId: userId });
      return "rejected";
    }
    for (const item of await itemsOf(tx, row.id)) {
      await tx.update(inventory).set({ onHand: sql`${inventory.onHand} - ${item.quantity}`, reserved: sql`${inventory.reserved} - ${item.quantity}` })
        .where(eq(inventory.variantId, item.variantId));
      await tx.insert(stockMovement).values({ variantId: item.variantId, actorId: userId, reason: `Venta del pedido ${row.number}`, delta: -item.quantity });
      // De la bolsa sale solo lo comprado: lo agregado después se queda.
      const line = and(eq(cartItem.variantId, item.variantId),
        sql`${cartItem.cartId} in (select ${cart.id} from ${cart} where ${cart.userId} = ${userId} and ${cart.closedAt} is null)`);
      await tx.delete(cartItem).where(and(line, lte(cartItem.quantity, item.quantity)));
      await tx.update(cartItem).set({ quantity: sql`${cartItem.quantity} - ${item.quantity}` }).where(line);
    }
    await tx.update(order).set({ status: "paid" }).where(eq(order.id, row.id));
    await tx.insert(orderEvent).values({ orderId: row.id, kind: "paid", actorId: userId });
    return "paid";
  });
}

export function cancelOrder(db: Database, userId: string, orderId: unknown) {
  return db.transaction(async (tx) => {
    const row = await lockOrder(tx, userId, orderId);
    if (row.status === "paid") throw new OrderError("Un pedido pagado no se cancela desde aquí.");
    if (row.status === "pending") await release(tx, row.id, "cancelled", userId);
  });
}

export async function readOrder(db: Database, userId: string, orderId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return;
  const [row] = await db.select().from(order).where(and(eq(order.id, orderId), eq(order.userId, userId)));
  if (!row) return;
  const events = await db.select().from(orderEvent).where(eq(orderEvent.orderId, row.id)).orderBy(asc(orderEvent.id));
  return { ...row, items: await itemsOf(db, row.id), events };
}

export const listOrders = (db: Database, userId: string) =>
  db.select().from(order).where(eq(order.userId, userId)).orderBy(desc(order.createdAt));

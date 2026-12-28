import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { Database } from "../../server/db/connection";
import { identifier } from "../catalog/application/input";
import { photoView } from "../catalog/infrastructure/read";
import { category, inventory, product, productImage, variant } from "../catalog/infrastructure/schema";
import { order, orderItem } from "../orders/schema";
import { cart, cartItem } from "./schema";

export class CartError extends Error {}

// El dueño sale siempre de la sesión: ninguna función recibe un id de carrito del cliente.
const activeCart = (userId: string) => and(eq(cart.userId, userId), isNull(cart.closedAt));

// Lo que este cliente ya apartó en su pedido por pagar sigue siendo suyo: no le resta disponibilidad.
const freeFor = (userId: string) => sql<number>`${inventory.onHand} - ${inventory.reserved} + coalesce((
  select sum(${orderItem.quantity}) from ${orderItem} inner join ${order} on ${order.id} = ${orderItem.orderId}
  where ${order.userId} = ${userId} and ${order.status} = 'pending' and ${orderItem.variantId} = ${inventory.variantId}), 0)`.mapWith(Number);

/** Bloquea el carrito activo (lo crea si falta) para que dos clics no se pisen. */
export async function lockCart(tx: Database, userId: string) {
  await tx.insert(cart).values({ userId }).onConflictDoNothing();
  const [row] = await tx.select({ id: cart.id }).from(cart).where(activeCart(userId)).for("update");
  return row.id;
}

/** Unidades que hoy se pueden pedir de una variante publicada; 0 si ya no se vende. */
async function purchasable(tx: Database, userId: string, variantId: string) {
  const [row] = await tx.select({ free: freeFor(userId) }).from(variant)
    .innerJoin(inventory, eq(inventory.variantId, variant.id)).innerJoin(product, eq(product.id, variant.productId))
    .innerJoin(category, eq(category.id, product.categoryId))
    .where(and(eq(variant.id, variantId), eq(variant.archived, false), eq(product.status, "published"), eq(category.archived, false)));
  return Math.max(0, row?.free ?? 0);
}

/** `mode` "add" suma a lo que ya había; "set" deja exactamente esa cantidad. */
export function putInCart(db: Database, userId: string, variantId: unknown, quantity: unknown, mode: "add" | "set") {
  const id = identifier(variantId);
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 9_999_999) {
    throw new CartError("Elige al menos una unidad.");
  }
  return db.transaction(async (tx) => {
    const cartId = await lockCart(tx, userId);
    const line = and(eq(cartItem.cartId, cartId), eq(cartItem.variantId, id));
    const [current] = await tx.select().from(cartItem).where(line);
    const total = mode === "add" ? quantity + (current?.quantity ?? 0) : quantity;
    const limit = await purchasable(tx, userId, id);
    if (limit < 1) throw new CartError("Este producto ya no está disponible.");
    if (total > limit) {
      const stock = limit === 1 ? "Solo queda 1 unidad" : `Solo quedan ${limit} unidades`;
      throw new CartError(mode === "add" && current ? `${stock} y ya tienes ${current.quantity} en tu carrito.` : `${stock}.`);
    }
    await tx.insert(cartItem).values({ cartId, variantId: id, quantity: total })
      .onConflictDoUpdate({ target: [cartItem.cartId, cartItem.variantId], set: { quantity: total } });
  });
}

export async function removeFromCart(db: Database, userId: string, variantId: unknown) {
  await db.delete(cartItem).where(and(eq(cartItem.variantId, identifier(variantId)),
    inArray(cartItem.cartId, db.select({ id: cart.id }).from(cart).where(activeCart(userId)))));
}

export async function cartCount(db: Database, userId: string) {
  const [row] = await db.select({ count: sql<number>`coalesce(sum(${cartItem.quantity}), 0)`.mapWith(Number) })
    .from(cartItem).innerJoin(cart, eq(cart.id, cartItem.cartId)).where(activeCart(userId));
  return row.count;
}

/** Líneas con precio y disponibilidad de ahora. El subtotal solo suma lo que se puede comprar. */
export async function readCart(db: Database, userId: string) {
  const rows = await db.select({
    variantId: variant.id, quantity: cartItem.quantity, signature: variant.signature, price: variant.price,
    productId: product.id, name: product.name, slug: product.slug,
    published: sql<boolean>`${product.status} = 'published' and not ${category.archived} and not ${variant.archived}`,
    free: freeFor(userId),
  }).from(cartItem).innerJoin(cart, eq(cart.id, cartItem.cartId)).innerJoin(variant, eq(variant.id, cartItem.variantId))
    .innerJoin(inventory, eq(inventory.variantId, variant.id)).innerJoin(product, eq(product.id, variant.productId))
    .innerJoin(category, eq(category.id, product.categoryId)).where(activeCart(userId))
    .orderBy(asc(product.name), asc(variant.sku));
  const images = rows.length ? await db.selectDistinctOn([productImage.productId], { productId: productImage.productId, id: productImage.id, alt: productImage.alt })
    .from(productImage).where(and(inArray(productImage.productId, rows.map((row) => row.productId)), eq(productImage.archived, false)))
    .orderBy(asc(productImage.productId), asc(productImage.position)) : [];
  const lines = rows.map((row) => {
    const limit = row.published ? Math.max(0, row.free) : 0;
    const image = images.find((item) => item.productId === row.productId);
    const price = Number(row.price);
    return {
      variantId: row.variantId, name: row.name, quantity: row.quantity, price, limit, total: price * row.quantity,
      slug: row.published ? row.slug : undefined,
      options: (JSON.parse(row.signature) as { name: string; value: string }[])
        .map(({ name, value }) => `${name.charAt(0).toUpperCase()}${name.slice(1)}: ${value}`).join(" · "),
      photo: row.published && image ? photoView(image.id, image.alt) : undefined,
      problem: limit === 0 ? "Ya no está disponible. Quítalo para continuar."
        : row.quantity > limit ? `Solo quedan ${limit}. Baja la cantidad.` : undefined,
    };
  });
  return { lines, subtotal: lines.reduce((sum, line) => sum + (line.problem ? 0 : line.total), 0) };
}

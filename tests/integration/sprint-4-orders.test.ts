import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { putInCart, readCart } from "../../src/modules/cart/cart";
import { category, inventory, product, variant } from "../../src/modules/catalog/infrastructure/schema";
import { cancelOrder, createOrder, listOrders, payOrder, readOrder, releaseExpired } from "../../src/modules/orders/orders";
import { order, orderEvent } from "../../src/modules/orders/schema";
import { saveAddress } from "../../src/modules/shipping/address";
import { user } from "../../src/server/db/identity-schema";
import { connectCatalogTestDatabase, deleteOrderData } from "../support/catalog-db";

let connection: ReturnType<typeof connectCatalogTestDatabase>;
let ana = "", beto = "", categoryId = "", productId = "", variantId = "";
const TOTAL = 1_000 + 1_500;

const stock = async () => (await connection.db.select({ onHand: inventory.onHand, reserved: inventory.reserved }).from(inventory).where(eq(inventory.variantId, variantId)))[0];

beforeAll(async () => {
  connection = connectCatalogTestDatabase();
  const { db } = connection;
  const slug = `pedidos-${randomUUID()}`;
  [{ id: categoryId }] = await db.insert(category).values({ name: "Pedidos", slug }).returning();
  [{ id: productId }] = await db.insert(product).values({ categoryId, slug, name: "Prueba de pedido", description: "x", status: "published" }).returning();
  [{ id: variantId }] = await db.insert(variant).values({ productId, sku: slug, signature: "[]", price: 1000n }).returning();
  await db.insert(inventory).values({ variantId, onHand: 1 });
});

// Cada caso parte de dos clientes nuevos con dirección y la última unidad en su bolsa.
async function clean() {
  for (const id of [ana, beto].filter(Boolean)) {
    await deleteOrderData(id);
    await connection.db.delete(user).where(eq(user.id, id));
  }
}
beforeEach(async () => {
  const { db } = connection;
  await clean();
  ana = `pedido-${randomUUID()}`;
  beto = `pedido-${randomUUID()}`;
  await db.update(inventory).set({ onHand: 1, reserved: 0 }).where(eq(inventory.variantId, variantId));
  await db.update(variant).set({ price: 1000n }).where(eq(variant.id, variantId));
  for (const id of [ana, beto]) {
    await db.insert(user).values({ id, name: "Pedido", email: `${id}@example.test` });
    await saveAddress(db, id, { recipient: "Cliente Sintético", phone: "987654321", department: "Lima", province: "Lima", district: "Miraflores", line: "Av. Prueba 123", reference: "" });
    await putInCart(db, id, variantId, 1, "set");
  }
});

afterAll(async () => {
  await clean();
  const { db } = connection;
  await db.delete(inventory).where(eq(inventory.variantId, variantId));
  await db.delete(variant).where(eq(variant.id, variantId));
  await db.delete(product).where(eq(product.id, productId));
  await db.delete(category).where(eq(category.id, categoryId));
  await connection.close();
});

it("dos clientes por la última unidad: solo uno la aparta", async () => {
  const { db } = connection;
  const results = await Promise.allSettled([createOrder(db, ana, TOTAL), createOrder(db, beto, TOTAL)]);
  expect(results.map((result) => result.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect(await stock()).toEqual({ onHand: 1, reserved: 1 });
});

it("repetir la confirmación devuelve el mismo pedido y el dueño sigue viendo su unidad", async () => {
  const { db } = connection;
  const [first, second] = await Promise.all([createOrder(db, ana, TOTAL), createOrder(db, ana, TOTAL)]);
  expect(second).toBe(first);
  expect(await listOrders(db, ana)).toHaveLength(1);
  expect(await stock()).toEqual({ onHand: 1, reserved: 1 });
  expect((await readCart(db, ana)).lines[0]).toMatchObject({ limit: 1, problem: undefined });
  expect((await readCart(db, beto)).lines[0].problem).toMatch(/disponible/);
});

it("el pago aprobado descuenta una sola vez y vacía lo comprado", async () => {
  const { db } = connection;
  const id = await createOrder(db, ana, TOTAL);
  expect(await payOrder(db, ana, id, false)).toBe("rejected");
  expect(await stock()).toEqual({ onHand: 1, reserved: 1 });
  const results = await Promise.all([payOrder(db, ana, id, true), payOrder(db, ana, id, true)]);
  expect(results).toEqual(["paid", "paid"]);
  expect(await stock()).toEqual({ onHand: 0, reserved: 0 });
  expect((await readCart(db, ana)).lines).toHaveLength(0);
  expect((await readOrder(db, ana, id))!.events.map((event) => event.kind)).toEqual(["created", "rejected", "paid"]);
  await expect(cancelOrder(db, ana, id)).rejects.toThrow(/pagado/);
});

it("cancelar o dejar vencer devuelve la unidad", async () => {
  const { db } = connection;
  const first = await createOrder(db, ana, TOTAL);
  await cancelOrder(db, ana, first);
  await cancelOrder(db, ana, first);
  expect(await stock()).toEqual({ onHand: 1, reserved: 0 });

  const second = await createOrder(db, ana, TOTAL);
  await db.update(order).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(order.id, second));
  await releaseExpired(db);
  await releaseExpired(db);
  expect(await stock()).toEqual({ onHand: 1, reserved: 0 });
  expect(await payOrder(db, ana, second, true)).toBe("expired");
  expect((await readOrder(db, ana, second))!.status).toBe("expired");
});

it("si el total cambió no crea pedido, y el pedido conserva el precio con el que se creó", async () => {
  const { db } = connection;
  await db.update(variant).set({ price: 1200n }).where(eq(variant.id, variantId));
  await expect(createOrder(db, ana, TOTAL)).rejects.toThrow(/total cambió/);
  expect(await stock()).toEqual({ onHand: 1, reserved: 0 });
  const id = await createOrder(db, ana, TOTAL + 200);
  await db.update(variant).set({ price: 9900n }).where(eq(variant.id, variantId));
  expect((await readOrder(db, ana, id))!.items[0].price).toBe(1200);
});

it("un cliente no ve ni toca pedidos ajenos, y la aplicación no borra el historial", async () => {
  const { db } = connection;
  const id = await createOrder(db, ana, TOTAL);
  expect(await readOrder(db, beto, id)).toBeUndefined();
  await expect(payOrder(db, beto, id, true)).rejects.toThrow(/No encontramos/);
  await expect(cancelOrder(db, beto, id)).rejects.toThrow(/No encontramos/);
  await expect(db.delete(order).where(eq(order.id, id))).rejects.toThrow();
  await expect(db.delete(orderEvent).where(eq(orderEvent.orderId, id))).rejects.toThrow();
});

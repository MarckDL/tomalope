import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, expect, it } from "vitest";
import { cartCount, putInCart, readCart, removeFromCart } from "../../src/modules/cart/cart";
import { category, inventory, product, variant } from "../../src/modules/catalog/infrastructure/schema";
import { readAddress, saveAddress } from "../../src/modules/shipping/address";
import { user } from "../../src/server/db/identity-schema";
import { connectCatalogTestDatabase } from "../support/catalog-db";

// Datos confirmados (no una transacción que se revierte) para probar la concurrencia real.
let connection: ReturnType<typeof connectCatalogTestDatabase>;
const owner = `carrito-${randomUUID()}`, other = `carrito-${randomUUID()}`;
let categoryId = "", productId = "", variantId = "";

beforeAll(async () => {
  connection = connectCatalogTestDatabase();
  const { db } = connection;
  await db.insert(user).values([owner, other].map((id) => ({ id, name: "Carrito", email: `${id}@example.test` })));
  [{ id: categoryId }] = await db.insert(category).values({ name: "Carrito", slug: owner }).returning();
  [{ id: productId }] = await db.insert(product).values({ categoryId, slug: owner, name: "Prueba de carrito", description: "x", status: "published" }).returning();
  [{ id: variantId }] = await db.insert(variant).values({ productId, sku: owner, signature: "[]", price: 1250n }).returning();
  await db.insert(inventory).values({ variantId, onHand: 6, reserved: 2 });
});

afterAll(async () => {
  const { db } = connection;
  await db.delete(user).where(eq(user.id, owner));
  await db.delete(user).where(eq(user.id, other));
  await db.delete(inventory).where(eq(inventory.variantId, variantId));
  await db.delete(variant).where(eq(variant.id, variantId));
  await db.delete(product).where(eq(product.id, productId));
  await db.delete(category).where(eq(category.id, categoryId));
  await connection.close();
});

it("acumula sin pasar del stock libre, aunque lleguen clics a la vez", async () => {
  const { db } = connection;
  const results = await Promise.allSettled(Array.from({ length: 6 }, () => putInCart(db, owner, variantId, 1, "add")));
  expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(4);
  expect(await cartCount(db, owner)).toBe(4);
  expect(await readCart(db, owner)).toMatchObject({ subtotal: 5000, lines: [{ quantity: 4, price: 1250, total: 5000, limit: 4, problem: undefined }] });
  for (const quantity of [0, -1, 1.5, 10_000_000, "2", null]) {
    expect(() => putInCart(db, owner, variantId, quantity, "set")).toThrow(/Elige/);
  }
  await expect(putInCart(db, owner, randomUUID(), 1, "add")).rejects.toThrow(/disponible/);
});

it("el único límite es el stock, y el carrito no lo aparta", async () => {
  const { db } = connection;
  await db.update(inventory).set({ onHand: 40 }).where(eq(inventory.variantId, variantId));
  await putInCart(db, other, variantId, 38, "set");
  expect(await cartCount(db, other)).toBe(38);
  // Lo que tiene uno en su bolsa no le quita cupo a otro.
  expect((await readCart(db, owner)).lines[0]).toMatchObject({ limit: 38, problem: undefined });
  expect(await db.select().from(inventory).where(eq(inventory.variantId, variantId))).toMatchObject([{ onHand: 40, reserved: 2 }]);
  await expect(putInCart(db, other, variantId, 1, "add")).rejects.toThrow("ya tienes 38 en tu carrito");
  await removeFromCart(db, other, variantId);
  await db.update(inventory).set({ onHand: 6 }).where(eq(inventory.variantId, variantId));
});

it("nadie ve ni cambia el carrito de otro", async () => {
  const { db } = connection;
  expect((await readCart(db, other)).lines).toEqual([]);
  await removeFromCart(db, other, variantId);
  expect(await cartCount(db, owner)).toBe(4);
});

it("avisa cuando baja el stock o el producto se retira, y no lo suma", async () => {
  const { db } = connection;
  await db.update(inventory).set({ onHand: 3 }).where(eq(inventory.variantId, variantId));
  expect(await readCart(db, owner)).toMatchObject({ subtotal: 0, lines: [{ problem: "Solo quedan 1. Baja la cantidad." }] });
  await putInCart(db, owner, variantId, 1, "set");
  expect((await readCart(db, owner)).subtotal).toBe(1250);
  await db.update(product).set({ status: "archived" }).where(eq(product.id, productId));
  expect(await readCart(db, owner)).toMatchObject({ subtotal: 0, lines: [{ limit: 0, slug: undefined, photo: undefined }] });
  await expect(putInCart(db, owner, variantId, 1, "add")).rejects.toThrow(/disponible/);
  await removeFromCart(db, owner, variantId);
  expect(await cartCount(db, owner)).toBe(0);
});

it("cada cliente guarda y lee solo su dirección", async () => {
  const { db } = connection;
  const value = { recipient: "Cliente Sintético", phone: "987654321", department: "Lima", province: "Lima", district: "Comas", line: "Av. Prueba 123", reference: "" };
  await saveAddress(db, owner, value);
  await saveAddress(db, owner, { ...value, district: "Ate" });
  expect(await readAddress(db, owner)).toEqual({ ...value, district: "Ate" });
  expect(await readAddress(db, other)).toBeUndefined();
});

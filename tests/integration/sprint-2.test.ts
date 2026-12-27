import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { and, eq, isNull } from "drizzle-orm";
import { afterAll, beforeAll, expect, it } from "vitest";
import { PAGE_SIZE, filters } from "../../src/modules/catalog/application/input";
import { prepareImage } from "../../src/modules/catalog/infrastructure/images";
import { addImage, adjustStock, archiveCategory, archiveImage, archiveVariant, saveCategory, saveProduct, saveVariant, setPublication } from "../../src/modules/catalog/infrastructure/manage";
import { listCatalog, publicImage, publicProduct } from "../../src/modules/catalog/infrastructure/read";
import { inventory, priceHistory, stockMovement } from "../../src/modules/catalog/infrastructure/schema";
import type { Database } from "../../src/server/db/connection";
import { session, user, userRole } from "../../src/server/db/identity-schema";
import { provisionOwner } from "../../src/server/provision-owner";
import { connectCatalogTestDatabase, form } from "../support/catalog-db";
import { codeFromTotpUri } from "../support/totp";

let connection: ReturnType<typeof connectCatalogTestDatabase>;
beforeAll(() => { connection = connectCatalogTestDatabase(); });
afterAll(() => connection?.close());

async function isolated(run: (db: Database, actor: string, categoryId: string) => Promise<void>) {
  const rollback = new Error("Revertir fixture");
  try {
    await connection.db.transaction(async (tx) => {
      const actor = randomUUID();
      await tx.insert(user).values({ id: actor, name: "Pruebas de catálogo", email: `s2-${actor}@example.test` });
      const categoryId = await saveCategory(tx, null, form({ name: "Pruebas", slug: `cat-${actor}` }));
      await run(tx, actor, categoryId);
      throw rollback;
    });
  } catch (error) {
    if (error !== rollback) throw error;
  }
}

const photo = async () => prepareImage(await readFile("public/images/termo-senda.webp"));

it("comprueba publicación, unicidad, precio, stock y visibilidad", async () => {
  await isolated(async (db, actor, categoryId) => {
    const slug = `termo-${actor}`;
    const productFields = form({ name: `Termo ${actor}`, slug, description: "Prueba sintética", categoryId });
    const id = await saveProduct(db, null, productFields);
    await expect(saveProduct(db, null, productFields)).rejects.toMatchObject({ cause: { code: "23505" } });
    await expect(setPublication(db, id, "published")).rejects.toThrow(/variante/);
    expect(await publicProduct(db, slug)).toBeNull();

    const v1 = await saveVariant(db, actor, id, form({ sku: `A-${actor}`, price: "50", options: "Color: Verde\nCapacidad: 500 ml" }));
    await expect(saveVariant(db, actor, id, form({ sku: `B-${actor}`, price: "80", options: "capacidad: 500 ml\nCOLOR: VERDE" })))
      .rejects.toMatchObject({ cause: { code: "23505" } });
    await expect(saveVariant(db, actor, id, form({ sku: `A-${actor}`, price: "80", options: "Capacidad: 750 ml\nColor: Azul" })))
      .rejects.toMatchObject({ cause: { code: "23505" } });
    await expect(setPublication(db, id, "published")).rejects.toThrow(/imagen/);
    const image = await addImage(db, id, "Foto prueba", await photo());
    expect(await publicImage(db, image, "small")).toBeUndefined();
    await setPublication(db, id, "published");
    expect((await publicImage(db, image, "small"))?.length).toBeGreaterThan(0);
    await expect(archiveCategory(db, categoryId)).rejects.toThrow(/publicados/);
    await expect(archiveImage(db, id, image)).rejects.toThrow(/imagen/);
    await expect(archiveVariant(db, id, v1)).rejects.toThrow(/variante/);
    await expect(saveVariant(db, actor, id, form({ sku: `B-${actor}`, price: "80", options: "Color: Azul" }))).rejects.toThrow(/opción/);
    const v2 = await saveVariant(db, actor, id, form({ sku: `B-${actor}`, price: "80", options: "Capacidad: 750 ml\nColor: Azul" }));
    expect((await listCatalog(db, filters({ q: actor, min: "60", "op.color": "verde" }))).products).toHaveLength(0);
    expect((await listCatalog(db, filters({ q: actor, min: "60", "op.color": "azul", categoria: `cat-${actor}` }))).products)
      .toMatchObject([{ slug, price: 8000 }]);

    const adjustment = form({ variantId: v1, expected: "0", onHand: "8", reason: "Conteo físico" });
    await adjustStock(db, actor, id, adjustment);
    await adjustStock(db, actor, id, adjustment);
    await expect(adjustStock(db, actor, id, form({ variantId: v1, expected: "0", onHand: "3", reason: "Conteo" }))).rejects.toThrow(/cambió/);
    await db.update(inventory).set({ reserved: 4 }).where(eq(inventory.variantId, v1));
    await expect(adjustStock(db, actor, id, form({ variantId: v1, expected: "8", onHand: "3", reason: "Conteo" }))).rejects.toThrow(/reservadas/);
    expect(await db.select().from(stockMovement).where(eq(stockMovement.variantId, v1))).toMatchObject([{ actorId: actor, delta: 8, reason: "Conteo físico" }]);

    await saveVariant(db, actor, id, form({ variantId: v1, sku: `A-${actor}`, price: "52,25", options: "Capacidad: 500 ml\nColor: Verde" }));
    expect(await db.select().from(priceHistory).where(eq(priceHistory.variantId, v1))).toHaveLength(2);
    expect(await db.select().from(priceHistory).where(and(eq(priceHistory.variantId, v1), isNull(priceHistory.validTo))))
      .toMatchObject([{ actorId: actor, price: 5225n }]);
    expect(await publicProduct(db, slug)).toMatchObject({ variants: [{ priceInCents: 5225, available: true }, { available: false }] });
    await archiveVariant(db, id, v2);
    expect((await publicProduct(db, slug))?.variants).toHaveLength(1);
    // La combinación archivada se puede volver a crear.
    await saveVariant(db, actor, id, form({ sku: `C-${actor}`, price: "80", options: "Capacidad: 750 ml\nColor: Azul" }));
    expect((await publicProduct(db, slug))?.variants).toHaveLength(2);
    await setPublication(db, id, "archived");
    expect(await publicProduct(db, slug)).toBeNull();
    expect(await publicImage(db, image, "large")).toBeUndefined();
    await archiveCategory(db, categoryId);
  });
}, 20_000);

it("pagina con orden estable y omite el borrador", async () => {
  await isolated(async (db, actor, categoryId) => {
    const asset = await photo();
    for (let i = 0; i <= PAGE_SIZE + 1; i++) {
      const id = await saveProduct(db, null, form({ name: `Serie ${actor} ${i}`, slug: `serie-${actor}-${i}`, description: "Prueba", categoryId }));
      await saveVariant(db, actor, id, form({ sku: `P-${actor}-${i}`, price: "25" }));
      if (i > PAGE_SIZE) continue;
      await addImage(db, id, "Foto de prueba", asset);
      await setPublication(db, id, "published");
    }
    const first = await listCatalog(db, filters({ q: actor }));
    const second = await listCatalog(db, filters({ q: actor, pagina: "2" }));
    expect(first.hasNext).toBe(true);
    expect((await listCatalog(db, filters({ q: `Série ${actor}` }))).products).toHaveLength(PAGE_SIZE);
    expect(first.products).toHaveLength(PAGE_SIZE);
    expect(second.products).toHaveLength(1);
    expect(new Set([...first.products, ...second.products].map(({ id }) => id)).size).toBe(PAGE_SIZE + 1);
    expect(await publicProduct(db, `serie-${actor}-${PAGE_SIZE + 1}`)).toBeNull();
  });
}, 20_000);

it("mantiene el enrolamiento al reintentar y da rol de propietario tras MFA", async () => {
  const { db } = connection;
  const credentials = { email: `s2-owner-${randomUUID()}@example.test`, password: "synthetic-owner-password" };
  const config = { origin: "http://localhost:3000", secret: "synthetic-only-s2-test-secret-long" };
  let id: string | undefined;
  try {
    let originalUri: string | undefined;
    let attempts = 0;
    id = await provisionOwner(db, config, credentials, async (uri, retry) => {
      attempts++;
      if (attempts === 1) {
        originalUri = uri;
        return "1234567";
      }
      expect(uri).toBe(originalUri);
      if (attempts === 2) {
        expect(retry).toMatch(/exactamente seis/);
        const now = Date.now();
        const adjacentCodes = [-2, -1, 0, 1, 2].map((offset) => codeFromTotpUri(uri, now + offset * 30_000));
        return ["000000", "111111", "222222", "333333", "444444", "555555"].find((code) => !adjacentCodes.includes(code))!;
      }
      expect(retry).toMatch(/incorrecto o vencido/);
      return codeFromTotpUri(uri);
    });
    expect(attempts).toBe(3);
    await expect(provisionOwner(db, config, credentials, async () => {
      throw new Error("El correo duplicado no debe iniciar el enrolamiento.");
    })).rejects.toThrow(/correo ya está registrado/);
    expect(await db.select().from(userRole).where(eq(userRole.userId, id))).toMatchObject([{ roleCode: "owner" }]);
    expect(await db.select().from(session).where(eq(session.userId, id))).toEqual([]);
    // Con S3 el ingreso exige correo verificado: el alta de propietario debe dejarlo así.
    expect(await db.select({ ok: user.emailVerified }).from(user).where(eq(user.id, id))).toEqual([{ ok: true }]);
  } finally {
    if (id) await db.delete(user).where(eq(user.id, id));
  }
}, 20_000);

it("la identidad de la aplicación no puede reescribir el historial", async () => {
  for (const statement of ["delete from stock_movements", "update stock_movements set reason = 'x'", "delete from price_history"]) {
    await expect(connection.db.execute(statement)).rejects.toMatchObject({ cause: { code: "42501" } });
  }
});

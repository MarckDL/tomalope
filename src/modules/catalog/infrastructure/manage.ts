import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import type { Database } from "../../../server/db/connection";
import { CatalogError, identifier, money, options, quantity, requiredText, sku, slug } from "../application/input";
import { category, inventory, optionValue, priceHistory, product, productImage, productImageAsset, productOption, stockMovement, variant, variantValue } from "./schema";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
const missing = () => new CatalogError("El recurso no está disponible para edición.");

async function lockCategory(tx: Tx, id: string) {
  const [row] = await tx.select().from(category).where(and(eq(category.id, id), eq(category.archived, false))).for("update");
  if (!row) throw new CatalogError("Selecciona una categoría activa.");
}

async function lockProduct(tx: Tx, id: string) {
  const [row] = await tx.select().from(product).where(eq(product.id, id)).for("update");
  if (!row || row.status === "archived") throw missing();
  return row;
}

async function activeVariant(tx: Tx, productId: string, variantId: string) {
  const [row] = await tx.select().from(variant)
    .where(and(eq(variant.id, variantId), eq(variant.productId, productId), eq(variant.archived, false)));
  if (!row) throw missing();
  return row;
}

async function assertVariants(tx: Tx, id: string) {
  const rows = await tx.select({ signature: variant.signature }).from(variant)
    .where(and(eq(variant.productId, id), eq(variant.archived, false)));
  if (!rows.length) throw new CatalogError("Se necesita al menos una variante activa.");
  const shapes = new Set(rows.map(({ signature }) => JSON.stringify(
    (JSON.parse(signature) as { name: string }[]).map(({ name }) => name),
  )));
  if (shapes.size > 1) throw new CatalogError("Todas las variantes activas deben usar los mismos nombres de opción.");
}

async function assertImage(tx: Tx, id: string) {
  const [image] = await tx.select({ id: productImage.id }).from(productImage)
    .where(and(eq(productImage.productId, id), eq(productImage.archived, false))).limit(1);
  if (!image) throw new CatalogError("Se necesita al menos una imagen activa.");
}

export async function saveCategory(db: Database, id: string | null, form: FormData) {
  const data = { slug: slug(form.get("slug")), name: requiredText(form.get("name"), "Nombre", 100) };
  if (!id) {
    const [row] = await db.insert(category).values(data).returning({ id: category.id });
    return row.id;
  }
  const [row] = await db.update(category).set(data).where(and(eq(category.id, id), eq(category.archived, false))).returning({ id: category.id });
  if (!row) throw missing();
  return row.id;
}

export async function archiveCategory(db: Database, id: string) {
  await db.transaction(async (tx) => {
    await lockCategory(tx, id);
    const [used] = await tx.select({ id: product.id }).from(product)
      .where(and(eq(product.categoryId, id), eq(product.status, "published"))).limit(1);
    if (used) throw new CatalogError("Reasigna o archiva primero los productos publicados de esta categoría.");
    await tx.update(category).set({ archived: true }).where(eq(category.id, id));
  });
}

export async function saveProduct(db: Database, id: string | null, form: FormData) {
  const data = {
    categoryId: identifier(form.get("categoryId")), name: requiredText(form.get("name"), "Nombre", 150),
    slug: slug(form.get("slug")), description: requiredText(form.get("description"), "Descripción", 2500),
  };
  return db.transaction(async (tx) => {
    if (id) await lockProduct(tx, id);
    await lockCategory(tx, data.categoryId);
    const [row] = id
      ? await tx.update(product).set(data).where(eq(product.id, id)).returning({ id: product.id })
      : await tx.insert(product).values(data).returning({ id: product.id });
    return row.id;
  });
}

export async function setPublication(db: Database, id: string, status: unknown) {
  if (status !== "published" && status !== "draft" && status !== "archived") throw new CatalogError("El estado no es válido.");
  await db.transaction(async (tx) => {
    const row = await lockProduct(tx, id);
    if (status === "published") {
      await lockCategory(tx, row.categoryId);
      await assertVariants(tx, id);
      await assertImage(tx, id);
    }
    await tx.update(product).set({ status }).where(eq(product.id, id));
  });
}

export async function saveVariant(db: Database, actorId: string, productId: string, form: FormData) {
  const attributes = options(form.get("options"));
  const data = { productId, sku: sku(form.get("sku")), signature: JSON.stringify(attributes), price: money(form.get("price")) };
  const id = form.get("variantId");
  return db.transaction(async (tx) => {
    const parent = await lockProduct(tx, productId);
    const previous = id ? await activeVariant(tx, productId, identifier(id)) : null;
    const [row] = previous
      ? await tx.update(variant).set(data).where(eq(variant.id, previous.id)).returning({ id: variant.id })
      : await tx.insert(variant).values(data).returning({ id: variant.id });
    if (!previous) await tx.insert(inventory).values({ variantId: row.id });
    if (!previous || previous.price !== data.price) {
      const { rows: [{ at }] } = await tx.execute<{ at: string }>(sql`select clock_timestamp()::text as at`);
      const now = sql`${at}::timestamptz`;
      await tx.update(priceHistory).set({ validTo: now }).where(and(eq(priceHistory.variantId, row.id), isNull(priceHistory.validTo)));
      await tx.insert(priceHistory).values({ variantId: row.id, actorId, price: data.price, validFrom: now });
    }
    await tx.delete(variantValue).where(eq(variantValue.variantId, row.id));
    if (attributes.length) {
      await tx.insert(productOption).values(attributes.map(({ name }) => ({ productId, name }))).onConflictDoNothing();
      const values = attributes.map((item) => ({ ...item, productId }));
      await tx.insert(optionValue).values(values).onConflictDoNothing();
      await tx.insert(variantValue).values(values.map((item) => ({ ...item, variantId: row.id })));
    }
    if (parent.status === "published") await assertVariants(tx, productId);
    return row.id;
  });
}

export async function archiveVariant(db: Database, productId: string, id: string) {
  await db.transaction(async (tx) => {
    const parent = await lockProduct(tx, productId);
    await activeVariant(tx, productId, id);
    const [stock] = await tx.select().from(inventory).where(eq(inventory.variantId, id)).for("update");
    if (stock?.reserved) throw new CatalogError("La variante tiene unidades reservadas.");
    await tx.update(variant).set({ archived: true }).where(eq(variant.id, id));
    if (parent.status === "published") await assertVariants(tx, productId);
  });
}

export async function adjustStock(db: Database, actorId: string, productId: string, form: FormData) {
  const variantId = identifier(form.get("variantId"));
  const expected = quantity(form.get("expected"));
  const onHand = quantity(form.get("onHand"));
  const reason = requiredText(form.get("reason"), "Motivo", 250);
  await db.transaction(async (tx) => {
    await lockProduct(tx, productId);
    await activeVariant(tx, productId, variantId);
    const [stock] = await tx.select().from(inventory).where(eq(inventory.variantId, variantId)).for("update");
    if (!stock) throw missing();
    if (stock.onHand === onHand) return;
    if (stock.onHand !== expected) throw new CatalogError("El stock cambió. Actualiza antes de reintentar.");
    if (onHand < stock.reserved) throw new CatalogError("El stock no puede quedar por debajo de las unidades reservadas.");
    await tx.update(inventory).set({ onHand }).where(eq(inventory.variantId, variantId));
    await tx.insert(stockMovement).values({ variantId, actorId, reason, delta: onHand - stock.onHand });
  });
}

export async function addImage(db: Database, id: string, alt: string, asset: { width: number; height: number; small: Buffer; large: Buffer }) {
  return db.transaction(async (tx) => {
    await lockProduct(tx, id);
    const [last] = await tx.select({ position: productImage.position }).from(productImage)
      .where(eq(productImage.productId, id)).orderBy(desc(productImage.position)).limit(1);
    const [{ id: imageId }] = await tx.insert(productImage).values({
      productId: id, alt, width: asset.width, height: asset.height, position: (last?.position ?? -1) + 1,
    }).returning({ id: productImage.id });
    await tx.insert(productImageAsset).values({ imageId, small: asset.small, large: asset.large });
    return imageId;
  });
}

export async function archiveImage(db: Database, productId: string, id: string) {
  await db.transaction(async (tx) => {
    const parent = await lockProduct(tx, productId);
    const [changed] = await tx.update(productImage).set({ archived: true })
      .where(and(eq(productImage.id, id), eq(productImage.productId, productId), eq(productImage.archived, false))).returning({ id: productImage.id });
    if (!changed) throw missing();
    if (parent.status === "published") await assertImage(tx, productId);
  });
}

export async function editorData(db: Database, id: string) {
  const [record] = await db.select().from(product).where(eq(product.id, id));
  if (!record) return null;
  const [variants, images] = await Promise.all([
    db.select({ variant, stock: inventory }).from(variant).innerJoin(inventory, eq(inventory.variantId, variant.id))
      .where(eq(variant.productId, id)).orderBy(asc(variant.sku)),
    db.select().from(productImage).where(eq(productImage.productId, id)).orderBy(asc(productImage.position)),
  ]);
  return { record, variants, images };
}

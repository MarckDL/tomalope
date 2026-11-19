import { and, asc, desc, eq, exists, gte, inArray, lte, or, sql } from "drizzle-orm";
import type { Database } from "../../../server/db/connection";
import { PAGE_SIZE, type CatalogFilters } from "../application/input";
import type { Photo, ProductView } from "../application/product-view";
import { category, inventory, product, productImage, productImageAsset, variant, variantValue } from "./schema";

const visible = and(eq(product.status, "published"), eq(category.archived, false));

export function photoView(id: string, alt: string, label = alt): Photo {
  return { src: `/media/catalogo/${id}/large`, smallSrc: `/media/catalogo/${id}/small`, alt, label };
}

export async function listCatalog(db: Database, input: CatalogFilters) {
  if (input.error) return { products: [], hasNext: false };
  const conditions = [visible, eq(variant.archived, false)];
  if (input.q) {
    const term = `%${input.q.replace(/[!%_]/g, "!$&")}%`;
    conditions.push(or(
      sql`${product.name} ilike ${term} escape '!'`, sql`${product.description} ilike ${term} escape '!'`,
      sql`${variant.sku} ilike ${term} escape '!'`,
    ));
  }
  if (input.category) conditions.push(eq(category.slug, input.category));
  if (input.min !== undefined) conditions.push(gte(variant.price, input.min));
  if (input.max !== undefined) conditions.push(lte(variant.price, input.max));
  for (const { name, value } of input.attributes) {
    conditions.push(exists(db.select({ id: variantValue.variantId }).from(variantValue)
      .where(and(eq(variantValue.variantId, variant.id), eq(variantValue.name, name), eq(variantValue.value, value)))));
  }
  const rows = await db.select({
    id: product.id, name: product.name, slug: product.slug,
    price: sql<number>`min(${variant.price})`.mapWith(Number),
    available: sql<boolean>`bool_or(${inventory.onHand} > ${inventory.reserved})`,
  }).from(product).innerJoin(category, eq(category.id, product.categoryId))
    .innerJoin(variant, eq(variant.productId, product.id)).innerJoin(inventory, eq(inventory.variantId, variant.id))
    .where(and(...conditions)).groupBy(product.id).orderBy(desc(product.createdAt), desc(product.id))
    .limit(PAGE_SIZE + 1).offset((input.page - 1) * PAGE_SIZE);
  const current = rows.slice(0, PAGE_SIZE);
  if (!current.length) return { products: [], hasNext: false };
  const images = await db.selectDistinctOn([productImage.productId], { productId: productImage.productId, id: productImage.id, alt: productImage.alt })
    .from(productImage).where(and(inArray(productImage.productId, current.map(({ id }) => id)), eq(productImage.archived, false)))
    .orderBy(asc(productImage.productId), asc(productImage.position));
  const photos = new Map(images.map(({ productId, id, alt }) => [productId, photoView(id, alt)]));
  return { products: current.map((item) => ({ ...item, photo: photos.get(item.id) })), hasNext: rows.length > PAGE_SIZE && input.page < 1000 };
}

export async function catalogChoices(db: Database) {
  const [categories, rows] = await Promise.all([
    db.select().from(category).where(eq(category.archived, false)).orderBy(asc(category.name)),
    db.selectDistinct({ name: variantValue.name, value: variantValue.value }).from(variantValue)
      .innerJoin(variant, eq(variant.id, variantValue.variantId)).innerJoin(product, eq(product.id, variant.productId))
      .innerJoin(category, eq(category.id, product.categoryId)).where(and(visible, eq(variant.archived, false)))
      .orderBy(asc(variantValue.name), asc(variantValue.value)),
  ]);
  const attributes = new Map<string, string[]>();
  for (const { name, value } of rows) {
    const values = attributes.get(name) ?? [];
    values.push(value);
    attributes.set(name, values);
  }
  return { categories, attributes };
}

export function publicProduct(db: Database, slug: string): Promise<ProductView | null> {
  return db.transaction(async (tx) => {
    const [row] = await tx.select({ product, category: category.name }).from(product)
      .innerJoin(category, eq(category.id, product.categoryId)).where(and(visible, eq(product.slug, slug)));
    if (!row) return null;
    const variants = await tx.select({ variant, stock: inventory }).from(variant)
      .innerJoin(inventory, eq(inventory.variantId, variant.id)).where(and(eq(variant.productId, row.product.id), eq(variant.archived, false)))
      .orderBy(asc(variant.price), asc(variant.sku));
    if (!variants.length) return null;
    const images = await tx.select().from(productImage).where(and(eq(productImage.productId, row.product.id), eq(productImage.archived, false)))
      .orderBy(asc(productImage.position));
    return {
      name: row.product.name, category: row.category, description: row.product.description,
      images: images.map(({ id, alt }, i) => photoView(id, alt, `Foto ${i + 1}: ${alt}`)),
      variants: variants.map(({ variant, stock }) => ({
        label: (JSON.parse(variant.signature) as { name: string; value: string }[])
          .map(({ name, value }) => `${name}: ${value}`).join(" · ") || "Única",
        priceInCents: Number(variant.price), available: stock.onHand > stock.reserved,
      })),
    };
  }, { accessMode: "read only", isolationLevel: "repeatable read" });
}

export async function publicImage(db: Database, id: string, size: "small" | "large") {
  const [row] = await db.select({ bytes: productImageAsset[size] }).from(productImage)
    .innerJoin(productImageAsset, eq(productImageAsset.imageId, productImage.id))
    .innerJoin(product, eq(product.id, productImage.productId)).innerJoin(category, eq(category.id, product.categoryId))
    .where(and(visible, eq(productImage.id, id), eq(productImage.archived, false)));
  return row?.bytes;
}

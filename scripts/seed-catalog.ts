import { readFile } from "node:fs/promises";
import { loadEnvConfig } from "@next/env";
import { eq, sql } from "drizzle-orm";
import { getDemoProduct } from "../src/modules/catalog/application/get-demo-product";
import { prepareImage } from "../src/modules/catalog/infrastructure/images";
import { addImage, adjustStock, saveProduct, saveVariant, setPublication } from "../src/modules/catalog/infrastructure/manage";
import { category, product } from "../src/modules/catalog/infrastructure/schema";
import { connectDatabase } from "../src/server/db/connection";
import { user } from "../src/server/db/identity-schema";

const form = (values: Record<string, string>) => {
  const result = new FormData();
  for (const [key, value] of Object.entries(values)) result.set(key, value);
  return result;
};

async function main() {
  loadEnvConfig(process.cwd());
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.protocol !== "postgresql:" || !["localhost", "127.0.0.1"].includes(url.hostname)
    || url.pathname !== "/tomalope" || url.username !== "tomalope_app") throw new Error("Usa la base sintética local de Compose.");
  const demo = getDemoProduct();
  const photos = await Promise.all(demo.images.map(async (image) => ({
    alt: image.alt, asset: await prepareImage(await readFile(`public${image.src}`)),
  })));
  const connection = connectDatabase(url.href);
  try {
    await connection.db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(24020001)`);
      const actor = "s2-catalog-seed";
      await tx.insert(user).values({ id: actor, name: "Carga sintética", email: "catalog-seed@example.test" }).onConflictDoNothing();
      const examples = [
        { slug: "termo-senda", name: demo.name, category: "Aire libre", categorySlug: "aire-libre", code: "SENDA" },
        { slug: "termo-escritorio", name: "Termo Escritorio", category: "Oficina", categorySlug: "oficina", code: "ESCRITORIO" },
      ];
      for (const item of examples) {
        const [found] = await tx.select({ id: product.id }).from(product).where(eq(product.slug, item.slug));
        if (found) continue;
        await tx.insert(category).values({ name: item.category, slug: item.categorySlug }).onConflictDoNothing();
        const [{ id: categoryId }] = await tx.select({ id: category.id }).from(category).where(eq(category.slug, item.categorySlug));
        const id = await saveProduct(tx, null, form({ categoryId, name: item.name, slug: item.slug, description: demo.description }));
        for (const [index, itemVariant] of demo.variants.entries()) {
          const variantId = await saveVariant(tx, actor, id, form({
            sku: `S2-${item.code}-${index + 1}`, price: (itemVariant.priceInCents / 100).toFixed(2), options: `Capacidad: ${itemVariant.capacity}`,
          }));
          if (itemVariant.available) await adjustStock(tx, actor, id, form({ variantId, expected: "0", onHand: "6", reason: "Carga sintética" }));
        }
        for (const { alt, asset } of photos) await addImage(tx, id, alt, asset);
        await setPublication(tx, id, "published");
      }
    });
    console.log("Catálogo sintético cargado.");
  } finally {
    await connection.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error && !error.cause ? error.message : "Falló la carga de catálogo.");
  process.exitCode = 1;
});

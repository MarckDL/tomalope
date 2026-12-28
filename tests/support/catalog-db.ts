import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { stockMovement } from "../../src/modules/catalog/infrastructure/schema";
import { order } from "../../src/modules/orders/schema";
import { connectDatabase } from "../../src/server/db/connection";

loadEnvConfig(process.cwd());

export function connectCatalogTestDatabase() {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.protocol !== "postgresql:" || !["localhost", "127.0.0.1"].includes(url.hostname)
    || url.pathname !== "/tomalope" || url.username !== "tomalope_app") throw new Error("Usa la base sintética de Compose.");
  return connectDatabase(url.href);
}

export function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

/** La aplicación no puede borrar pedidos; las pruebas los limpian con la identidad de migración. */
export async function deleteOrderData(userId: string) {
  const url = new URL(process.env.DATABASE_MIGRATION_URL ?? "");
  if (!["localhost", "127.0.0.1"].includes(url.hostname) || url.pathname !== "/tomalope") throw new Error("Usa la base sintética de Compose.");
  const connection = connectDatabase(url.href);
  await connection.db.delete(order).where(eq(order.userId, userId));
  await connection.db.delete(stockMovement).where(eq(stockMovement.actorId, userId));
  await connection.close();
}

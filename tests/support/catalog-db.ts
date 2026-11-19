import { loadEnvConfig } from "@next/env";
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

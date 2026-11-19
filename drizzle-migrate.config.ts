import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";
import schemaConfig from "./drizzle.config";

loadEnvConfig(process.cwd());

const url = process.env.DATABASE_MIGRATION_URL;
if (!url) {
  throw new Error("Configura DATABASE_MIGRATION_URL con la identidad de migración.");
}

export default defineConfig({
  ...schemaConfig,
  dbCredentials: { url },
});

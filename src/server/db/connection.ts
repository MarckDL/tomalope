import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export function connectDatabase(url: string) {
  const pool = new Pool({ connectionString: url, max: 4, connectionTimeoutMillis: 5000 });
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

export type Database = Omit<ReturnType<typeof connectDatabase>["db"], "$client">;

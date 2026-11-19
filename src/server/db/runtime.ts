import { connectDatabase } from "./connection";

let connection: ReturnType<typeof connectDatabase> | undefined;

export function getDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Configura DATABASE_URL para conectar Tomalope.");
  connection ??= connectDatabase(url);
  return connection.db;
}

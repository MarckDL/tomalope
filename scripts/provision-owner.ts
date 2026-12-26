import { createInterface } from "node:readline/promises";
import { loadEnvConfig } from "@next/env";
import { connectDatabase } from "../src/server/db/connection";
import { ownerAuthConfig } from "../src/server/owner-auth";
import { provisionOwner } from "../src/server/provision-owner";

async function main() {
  loadEnvConfig(process.cwd());
  const url = process.env.DATABASE_URL;
  const email = process.argv[2];
  const password = process.env.TOMALOPE_OWNER_PASSWORD;
  if (!url || !email || !password || !process.stdin.isTTY) throw new Error("Ejecuta pnpm catalog:owner correo con TOMALOPE_OWNER_PASSWORD en una terminal.");
  const config = ownerAuthConfig();
  const connection = connectDatabase(url);
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  try {
    await provisionOwner(connection.db, config, { email, password }, async (uri, retryMessage) => {
      if (retryMessage) {
        console.log(retryMessage);
      } else {
        console.log("Importa esta URI privada en tu autenticador. Si reinicias el alta, vuelve a agregar la cuenta con la clave nueva:");
        console.log(uri);
      }
      return (await prompt.question("Código de seis dígitos: ")).trim();
    });
    console.log("Cuenta habilitada en /admin/acceso.");
  } finally {
    prompt.close();
    await connection.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error && !error.cause ? error.message : "Falló el alta de propietario.");
  process.exitCode = 1;
});

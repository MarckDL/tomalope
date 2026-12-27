import { randomUUID } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, expect, it } from "vitest";
import { createAuthProbe } from "../../src/server/auth-probe";
import { connectDatabase } from "../../src/server/db/connection";
import { session, user, userRole } from "../../src/server/db/identity-schema";
import { connectCatalogTestDatabase } from "../support/catalog-db";

loadEnvConfig(process.cwd());

const origin = "http://localhost:3000";
const emails: string[] = [];
let connection: ReturnType<typeof connectDatabase>;
let auth: ReturnType<typeof createAuthProbe>;
let profile = "";

beforeAll(() => {
  connection = connectCatalogTestDatabase();
  // Google simulado: se sustituye solo la verificación del token y la lectura del perfil.
  auth = createAuthProbe(connection.db, origin, process.env.BETTER_AUTH_SECRET!, false, () => {}, {
    clientId: "cliente-sintetico", clientSecret: "secreto-sintetico",
    verifyIdToken: async () => true,
    getUserInfo: async () => ({ user: { id: profile, email: profile, name: "Google", emailVerified: true }, data: { sub: profile } as never }),
  });
});
afterAll(async () => {
  for (const email of emails) await connection.db.delete(user).where(eq(user.email, email));
  await connection.close();
});

const newEmail = () => { const email = `google-${randomUUID()}@example.test`; emails.push(email); profile = email; return email; };
const google = () => auth.handler(new Request(`${origin}/api/auth/sign-in/social`, {
  method: "POST", headers: { "Content-Type": "application/json", origin, "x-forwarded-for": "10.9.9.9" },
  body: JSON.stringify({ provider: "google", idToken: { token: "sintetico" } }),
}));

it("crea un cliente verificado al entrar con Google", async () => {
  const email = newEmail();
  const response = await google();
  expect(response.status).toBe(200);
  expect(response.headers.getSetCookie().join()).toContain("session_token");
  const [row] = await connection.db.select().from(user).where(eq(user.email, email));
  expect(row.emailVerified).toBe(true);
  expect((await connection.db.select().from(userRole).where(eq(userRole.userId, row.id))).map((r) => r.roleCode)).toEqual(["customer"]);
});

it("no deja que un propietario evite el segundo factor entrando con Google", async () => {
  const email = newEmail();
  const id = randomUUID();
  await connection.db.insert(user).values({ id, email, name: "Propietario", emailVerified: true, twoFactorEnabled: true });
  await connection.db.insert(userRole).values({ userId: id, roleCode: "owner" });
  const response = await google();
  expect(response.ok).toBe(false);
  expect(response.headers.getSetCookie().join()).not.toContain("session_token=");
  expect(await connection.db.select().from(session).where(eq(session.userId, id))).toEqual([]);
});

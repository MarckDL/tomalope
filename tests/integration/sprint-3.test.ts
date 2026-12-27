import { randomUUID } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, expect, it } from "vitest";
import { checkOwnerAccess, createAuthProbe } from "../../src/server/auth-probe";
import { connectDatabase } from "../../src/server/db/connection";
import { user, userRole } from "../../src/server/db/identity-schema";
import { connectCatalogTestDatabase } from "../support/catalog-db";

loadEnvConfig(process.cwd());

const origin = "http://localhost:3000";
const password = "cliente-sintetico-10";
const links = new Map<string, string>();
const emails: string[] = [];
let connection: ReturnType<typeof connectDatabase>;
let auth: ReturnType<typeof createAuthProbe>;

beforeAll(() => {
  connection = connectCatalogTestDatabase();
  auth = createAuthProbe(connection.db, origin, process.env.BETTER_AUTH_SECRET!, false, (email, url) => { links.set(email, url); });
});
afterAll(async () => {
  for (const email of emails) await connection.db.delete(user).where(eq(user.email, email));
  await connection.close();
});

const newEmail = () => { const email = `s3-${randomUUID()}@example.test`; emails.push(email); return email; };
const post = (path: string, body: object) => auth.handler(new Request(`${origin}/api/auth/${path}`, {
  method: "POST", headers: { "Content-Type": "application/json", origin, "x-forwarded-for": `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` }, body: JSON.stringify(body),
}));
const signUp = (email: string, extra: object = {}) => post("sign-up/email", { name: "Cliente", email, password: "lo-que-envie-el-cliente", ...extra });
const tokenFor = (email: string) => new URL(links.get(email)!).searchParams.get("token")!;
const setPassword = (token: string, newPassword = password) => post("reset-password", { token, newPassword });
const verified = async (email: string) => (await connection.db.select().from(user).where(eq(user.email, email)))[0];
const roles = async (email: string) => (await connection.db.select({ code: userRole.roleCode }).from(userRole)
  .innerJoin(user, eq(user.id, userRole.userId)).where(eq(user.email, email))).map(({ code }) => code);

it("crea la cuenta sin contraseña y la activa desde el enlace del correo", async () => {
  const email = newEmail();
  const created = await signUp(email);
  expect(created.status).toBe(200);
  expect(created.headers.getSetCookie()).toEqual([]);
  expect(await roles(email)).toEqual(["customer"]);
  expect((await verified(email)).emailVerified).toBe(false);
  // La contraseña enviada al registrarse no sirve: solo cuenta la creada desde el enlace.
  expect((await post("sign-in/email", { email, password: "lo-que-envie-el-cliente" })).status).toBe(401);

  const link = new URL(links.get(email)!);
  expect(link.origin + link.pathname).toBe(`${origin}/crear-clave`);
  const token = tokenFor(email);
  expect((await setPassword(token)).status).toBe(200);
  expect((await verified(email)).emailVerified).toBe(true);
  expect((await setPassword(token, "otra-clave-distinta")).status).toBe(400);

  const signedIn = await post("sign-in/email", { email, password });
  expect(signedIn.status).toBe(200);
  const cookie = signedIn.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  expect(await checkOwnerAccess(connection.db, auth, new Headers({ cookie }))).toBe(403);
});

it("registrar un correo ajeno no da acceso y el dueño recupera la cuenta", async () => {
  const email = newEmail();
  const first = await (await signUp(email)).json();
  links.delete(email);
  const repeated = await signUp(email, { name: "Dueño" });
  expect(repeated.status).toBe(200);
  expect(Object.keys((await repeated.json()).user).sort()).toEqual(Object.keys(first.user).sort());
  expect(await roles(email)).toEqual(["customer"]);
  expect((await setPassword(tokenFor(email))).status).toBe(200);
  expect((await post("sign-in/email", { email, password: "lo-que-envie-el-cliente" })).status).toBe(401);
});

it("rechaza claves cortas, nombres inválidos, imágenes y enlaces manipulados", async () => {
  expect((await post("sign-up/email", { name: "   ", email: newEmail(), password })).status).toBe(400);
  expect((await post("sign-up/email", { name: "a\u0000b", email: newEmail(), password })).status).toBe(400);
  const email = newEmail();
  expect((await signUp(email, { image: "https://evil.example/x.png" })).status).toBe(200);
  expect((await verified(email)).image).toBeFalsy();
  expect((await setPassword(tokenFor(email), "corta-123")).status).toBe(400);
  expect((await setPassword(`${tokenFor(email)}x`)).status).toBe(400);
  expect((await verified(email)).emailVerified).toBe(false);
});

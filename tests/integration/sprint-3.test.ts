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
const signUp = (email: string, extra: object = {}) => post("sign-up/email", { name: "Cliente", email, password, ...extra });
const roles = async (email: string) => (await connection.db.select({ code: userRole.roleCode }).from(userRole)
  .innerJoin(user, eq(user.id, userRole.userId)).where(eq(user.email, email))).map(({ code }) => code);

it("registra un cliente sin sesión hasta que verifica su correo", async () => {
  const email = newEmail();
  const created = await signUp(email, { callbackURL: "https://evil.example/robo" });
  expect(created.status).toBe(200);
  expect(created.headers.getSetCookie()).toEqual([]);
  expect(await roles(email)).toEqual(["customer"]);

  const blocked = await post("sign-in/email", { email, password });
  expect(blocked.status).toBe(403);

  const link = new URL(links.get(email)!);
  expect(link.searchParams.get("callbackURL")).toBe("/ingresar?verificado=1");
  const verified = await auth.handler(new Request(link));
  expect(verified.headers.get("location")).toBe("/ingresar?verificado=1");

  const signedIn = await post("sign-in/email", { email, password });
  expect(signedIn.status).toBe(200);
  const cookie = signedIn.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
  expect(await checkOwnerAccess(connection.db, auth, new Headers({ cookie }))).toBe(403);
});

it("no revela ni altera una cuenta existente al repetir el correo", async () => {
  const email = newEmail();
  const first = await (await signUp(email)).json();
  const [before] = await connection.db.select().from(user).where(eq(user.email, email));
  const repeated = await signUp(email, { name: "Intruso" });
  expect(repeated.status).toBe(200);
  expect(Object.keys((await repeated.json()).user).sort()).toEqual(Object.keys(first.user).sort());
  const [after] = await connection.db.select().from(user).where(eq(user.email, email));
  expect(after).toEqual(before);
  expect(await roles(email)).toEqual(["customer"]);
});

it("rechaza contraseñas cortas, nombres vacíos y enlaces manipulados", async () => {
  expect((await post("sign-up/email", { name: "C", email: newEmail(), password: "corta-123" })).status).toBe(400);
  expect((await post("sign-up/email", { name: "   ", email: newEmail(), password })).status).toBe(400);
  const email = newEmail();
  await signUp(email);
  const link = new URL(links.get(email)!);
  link.searchParams.set("token", `${link.searchParams.get("token")}x`);
  const response = await auth.handler(new Request(link));
  expect(response.headers.get("location")).toContain("error=INVALID_TOKEN");
  const [row] = await connection.db.select().from(user).where(eq(user.email, email));
  expect(row.emailVerified).toBe(false);
});

it("no guarda imagen del cliente ni acepta caracteres de control", async () => {
  // Un NUL solo fallaba al insertar: la respuesta delataba si el correo existía.
  expect((await post("sign-up/email", { name: "a\u0000b", email: newEmail(), password })).status).toBe(400);
  const email = newEmail();
  expect((await signUp(email, { image: "https://evil.example/\u0000.png" })).status).toBe(200);
  const [row] = await connection.db.select().from(user).where(eq(user.email, email));
  expect(row.image).toBeFalsy();
});

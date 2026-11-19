import { createHmac, randomUUID } from "node:crypto";
import { loadEnvConfig } from "@next/env";
import { eq, sql } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createAuthProbe, checkOwnerAccess } from "../../src/server/auth-probe";
import { connectDatabase } from "../../src/server/db/connection";
import { user, userRole } from "../../src/server/db/schema";
import { OWNER_ROLE } from "../../src/modules/identity/owner-access";

loadEnvConfig(process.cwd());

const origin = "http://localhost:3000";
const password = "synthetic-password-for-s1";
let connection: ReturnType<typeof connectDatabase>;
let auth: ReturnType<typeof createAuthProbe>;
const fixtureEmails: string[] = [];

beforeAll(() => {
  const url = new URL(process.env.DATABASE_URL ?? "");
  if (url.protocol !== "postgresql:" || !["127.0.0.1", "localhost"].includes(url.hostname)
    || url.pathname !== "/tomalope" || url.username !== "tomalope_app") {
    throw new Error("La integración S1 requiere PostgreSQL sintético de Compose y el rol tomalope_app.");
  }

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("Configura BETTER_AUTH_SECRET para las pruebas S1.");

  connection = connectDatabase(url.href);
  auth = createAuthProbe(connection.db, origin, secret);
});

afterEach(async () => {
  for (const email of fixtureEmails.splice(0)) {
    await connection.db.delete(user).where(eq(user.email, email));
  }
});

afterAll(async () => {
  await connection?.close();
});

function createFixture() {
  const id = randomUUID();
  const email = `s1-${id}@example.test`;
  fixtureEmails.push(email);
  return { id, email, name: "Cuenta sintética S1" };
}

class AuthClient {
  private readonly cookies = new Map<string, string>();

  headers() {
    return new Headers({ cookie: Array.from(this.cookies.values()).join("; ") });
  }

  async post(path: string, body: Record<string, unknown> = {}) {
    const headers = this.headers();
    headers.set("content-type", "application/json");
    headers.set("origin", origin);
    const response = await auth.handler(new Request(`${origin}/api/auth/${path}`, {
      method: "POST", headers, body: JSON.stringify(body),
    }));

    for (const value of response.headers.getSetCookie()) {
      const pair = value.split(";", 1)[0];
      const name = pair.slice(0, pair.indexOf("="));
      if (/;\s*Max-Age=0(?:;|$)/i.test(value) || pair.endsWith("=")) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, pair);
      }
    }

    expect(response.ok, `Better Auth: ${path} respondió ${response.status}`).toBe(true);
    return response;
  }
}

function codeFromTotpUri(uri: string): string {
  const secret = new URL(uri).searchParams.get("secret");
  if (!secret) throw new Error("La prueba de MFA no recibió el secreto TOTP.");
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes: number[] = [];
  let value = 0;
  let bits = 0;
  for (const char of secret.toUpperCase().replace(/=+$/, "")) {
    const digit = alphabet.indexOf(char);
    if (digit < 0) throw new Error("El secreto TOTP de prueba debe estar en Base32.");
    value = (value << 5) | digit;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 0xff);
    }
  }

  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const digest = createHmac("sha1", Buffer.from(bytes)).update(counter).digest();
  return ((digest.readUInt32BE(digest.at(-1)! & 0x0f) & 0x7fffffff) % 1_000_000)
    .toString().padStart(6, "0");
}

describe("identidad de prueba con PostgreSQL", () => {
  it("deniega sin MFA, exige TOTP y aplica revocaciones inmediatamente", async () => {
    const { email, name } = createFixture();
    const db = connection.db;
    const client = new AuthClient();

    expect(await checkOwnerAccess(db, auth, client.headers())).toBe(401);
    const signup = await client.post("sign-up/email", { email, name, password });
    const { user: signedUp } = await signup.json() as { user: { id: string } };

    await db.insert(userRole).values({ userId: signedUp.id, roleCode: OWNER_ROLE });
    expect(await checkOwnerAccess(db, auth, client.headers())).toBe(403);

    const enrollment = await client.post("two-factor/enable", { password });
    const { totpURI } = await enrollment.json() as { totpURI: string };
    await client.post("two-factor/verify-totp", { code: codeFromTotpUri(totpURI) });
    await client.post("sign-out");

    const signIn = await client.post("sign-in/email", { email, password });
    expect(await signIn.json()).toMatchObject({ twoFactorRedirect: true });
    expect(await checkOwnerAccess(db, auth, client.headers())).toBe(401);

    await client.post("two-factor/verify-totp", { code: codeFromTotpUri(totpURI) });
    const activeCookie = client.headers();
    expect(await checkOwnerAccess(db, auth, activeCookie)).toBe(200);

    await db.delete(userRole).where(eq(userRole.userId, signedUp.id));
    expect(await checkOwnerAccess(db, auth, activeCookie)).toBe(403);

    await client.post("sign-out");
    expect(await checkOwnerAccess(db, auth, activeCookie)).toBe(401);
  }, 20_000);
});

describe("transacciones con la identidad de ejecución", () => {
  it("revierte la primera escritura si falla la segunda por una FK", async () => {
    const db = connection.db;
    const fixture = createFixture();

    await expect(db.transaction(async (tx) => {
      await tx.insert(user).values(fixture);
      await tx.insert(userRole).values({ userId: fixture.id, roleCode: "role-missing-s1" });
    })).rejects.toMatchObject({ cause: { code: "23503" } });

    expect(await db.select().from(user).where(eq(user.id, fixture.id))).toEqual([]);
  });

  it("resuelve dos escrituras concurrentes sin duplicar la asignación", async () => {
    const db = connection.db;
    const fixture = createFixture();
    await db.insert(user).values(fixture);

    const assign = () => db.transaction(async (tx) => {
      const backend = await tx.execute<{ pid: number }>(sql`select pg_backend_pid() as pid`);
      const inserted = await tx.insert(userRole)
        .values({ userId: fixture.id, roleCode: "customer" })
        .onConflictDoNothing()
        .returning();
      return { pid: backend.rows[0].pid, affected: inserted.length };
    });

    const [first, second] = await Promise.all([assign(), assign()]);
    expect(first.pid).not.toBe(second.pid);
    expect(first.affected + second.affected).toBe(1);
    expect(await db.select().from(userRole).where(eq(userRole.userId, fixture.id))).toHaveLength(1);
  });

  it("carece de permiso DDL en el esquema de aplicación", async () => {
    const db = connection.db;
    await expect(db.transaction(async (tx) => {
      await tx.execute(sql`create table public.s1_ddl_permission_probe (id integer)`);
      tx.rollback();
    })).rejects.toMatchObject({ cause: { code: "42501" } });
  });
});

import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { hasOwnerAccess } from "../modules/identity/owner-access";
import type { Database } from "./db/connection";
import * as schema from "./db/schema";

// S1 exercises this factory through the provider's request handler in tests.
export function createAuthProbe(db: Database, baseURL: string, secret: string) {
  return betterAuth({
    appName: "Tomalope",
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true },
    session: { cookieCache: { enabled: false } },
    plugins: [twoFactor()],
  });
}

export async function checkOwnerAccess(
  db: Database,
  auth: ReturnType<typeof createAuthProbe>,
  headers: Headers,
): Promise<401 | 403 | 200> {
  const session = await auth.api.getSession({ headers });
  if (!session) return 401;

  const roles = await db.select({ code: schema.userRole.roleCode })
    .from(schema.userRole)
    .where(eq(schema.userRole.userId, session.user.id));

  return hasOwnerAccess(roles.map(({ code }) => code), session.user.twoFactorEnabled === true) ? 200 : 403;
}

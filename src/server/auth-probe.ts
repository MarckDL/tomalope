import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { hasOwnerAccess } from "../modules/identity/owner-access";
import type { Database } from "./db/connection";
import * as schema from "./db/schema";

export function createAuthProbe(db: Database, baseURL: string, secret: string, allowProvisioning = true) {
  return betterAuth({
    appName: "Tomalope",
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true, disableSignUp: !allowProvisioning },
    rateLimit: { enabled: !allowProvisioning },
    session: { cookieCache: { enabled: false } },
    plugins: [twoFactor({ trustDeviceMaxAge: 0 })],
  });
}

export async function getOwnerSession(
  db: Database,
  auth: ReturnType<typeof createAuthProbe>,
  headers: Headers,
) {
  const session = await auth.api.getSession({ headers });
  if (!session) return { status: 401 as const };

  const roles = await db.select({ code: schema.userRole.roleCode })
    .from(schema.userRole)
    .where(eq(schema.userRole.userId, session.user.id));

  if (!hasOwnerAccess(roles.map(({ code }) => code), session.user.twoFactorEnabled === true)) return { status: 403 as const };
  return { status: 200 as const, actorId: session.user.id };
}

export async function checkOwnerAccess(
  db: Database, auth: ReturnType<typeof createAuthProbe>, headers: Headers,
) {
  return (await getOwnerSession(db, auth, headers)).status;
}

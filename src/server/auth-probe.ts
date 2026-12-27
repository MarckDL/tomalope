import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { twoFactor } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { hasOwnerAccess } from "../modules/identity/owner-access";
import type { Database } from "./db/connection";
import * as schema from "./db/schema";

export const VERIFIED_PATH = "/ingresar?verificado=1";

// allowProvisioning es solo para el alta de propietarios por consola: sin verificación ni límite de intentos.
export function createAuthProbe(
  db: Database, baseURL: string, secret: string, allowProvisioning = true,
  sendVerification?: (email: string, url: string) => void,
) {
  return betterAuth({
    appName: "Tomalope",
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      // Sin forma de enviar el enlace nadie podría verificar: el registro se cierra.
      disableSignUp: !allowProvisioning && !sendVerification,
      requireEmailVerification: !allowProvisioning,
      minPasswordLength: 10,
    },
    emailVerification: sendVerification && {
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => {
        const link = new URL(url);
        link.searchParams.set("callbackURL", VERIFIED_PATH);
        sendVerification(user.email, link.toString());
      },
    },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path !== "/sign-up/email" || allowProvisioning) return;
        const name = typeof context.body?.name === "string" ? context.body.name.trim() : "";
        if (!name || name.length > 100 || /\p{Cc}/u.test(name)) throw new APIError("BAD_REQUEST", { message: "Nombre inválido." });
        return { context: { body: { ...context.body, name, image: "" } } };
      }),
    },
    databaseHooks: allowProvisioning ? undefined : {
      user: { create: { after: async (user) => {
        await db.insert(schema.userRole).values({ userId: user.id, roleCode: "customer" });
      } } },
    },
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

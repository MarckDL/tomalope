import { randomBytes } from "node:crypto";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { twoFactor } from "better-auth/plugins";
import type { GoogleOptions } from "better-auth/social-providers";
import { eq } from "drizzle-orm";
import { hasOwnerAccess } from "../modules/identity/owner-access";
import type { Database } from "./db/connection";
import * as schema from "./db/schema";

// allowProvisioning es solo para el alta de propietarios por consola: sin verificación ni límite de intentos.
export function createAuthProbe(
  db: Database, baseURL: string, secret: string, allowProvisioning = true,
  sendLink?: (email: string, url: string) => void | Promise<void>,
  google?: GoogleOptions,
) {
  // La contraseña la crea quien abre el correo: así nadie puede reservar una cuenta ajena.
  const sendPasswordLink = async ({ user }: { user: { email: string } }) => {
    await auth.api.requestPasswordReset({ body: { email: user.email } });
  };
  const auth: { handler: (request: Request) => Promise<Response>; api: { requestPasswordReset: (input: { body: { email: string } }) => Promise<unknown> } } = build();
  return auth as unknown as ReturnType<typeof build>;

  function build() { return betterAuth({
    appName: "Tomalope",
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: {
      enabled: true,
      // Sin forma de enviar el enlace nadie podría verificar: el registro se cierra.
      disableSignUp: !allowProvisioning && !sendLink,
      requireEmailVerification: !allowProvisioning,
      minPasswordLength: 10,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: sendLink && (async ({ user, token }) => {
        await sendLink(user.email, `${new URL(baseURL).origin}/crear-clave?token=${token}`);
      }),
      // Registrar de nuevo un correo envía otro enlace: sirve para recuperar la cuenta.
      onExistingUserSignUp: sendLink && sendPasswordLink,
      onPasswordReset: async ({ user }) => {
        await db.update(schema.user).set({ emailVerified: true }).where(eq(schema.user.id, user.id));
      },
    },
    emailVerification: sendLink && { sendOnSignIn: true, sendVerificationEmail: sendPasswordLink },
    socialProviders: google ? { google } : undefined,
    // Sin esto, un estado de Google vencido acaba en /api/auth/error, que no existe.
    onAPIError: { errorURL: `${new URL(baseURL).origin}/ingresar?google=1` },
    hooks: {
      before: createAuthMiddleware(async (context) => {
        if (context.path !== "/sign-up/email" || allowProvisioning) return;
        const name = typeof context.body?.name === "string" ? context.body.name.trim() : "";
        if (!name || name.length > 100 || /\p{Cc}/u.test(name)) throw new APIError("BAD_REQUEST", { message: "Nombre inválido." });
        return { context: { body: { ...context.body, name, image: "", password: randomBytes(32).toString("hex") } } };
      }),
    },
    databaseHooks: allowProvisioning ? undefined : {
      // Google no pasa por el segundo factor: un propietario solo entra con contraseña y TOTP.
      session: { create: { before: async (session, context) => {
        if (context?.path !== "/sign-in/social" && !context?.path.startsWith("/callback")) return;
        const roles = await db.select({ code: schema.userRole.roleCode }).from(schema.userRole).where(eq(schema.userRole.userId, session.userId));
        if (roles.some(({ code }) => code === "owner")) return false;
      } } },
      user: { create: { after: async (user) => {
        await db.insert(schema.userRole).values({ userId: user.id, roleCode: "customer" });
      } } },
    },
    rateLimit: { enabled: !allowProvisioning },
    session: { cookieCache: { enabled: false } },
    plugins: [twoFactor({ trustDeviceMaxAge: 0 })],
  }); }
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

import { eq } from "drizzle-orm";
import { OWNER_ROLE } from "../modules/identity/owner-access";
import { createAuthProbe } from "./auth-probe";
import type { Database } from "./db/connection";
import { session, user, userRole } from "./db/identity-schema";

export async function provisionOwner(
  db: Database, config: { origin: string; secret: string }, credentials: { email: string; password: string },
  getCode: (uri: string, retryMessage?: string) => Promise<string>,
) {
  const email = credentials.email.trim().toLowerCase();
  const { password } = credentials;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 14 || password.length > 128) {
    throw new Error("Indica un correo válido y una contraseña de 14 a 128 caracteres.");
  }
  const auth = createAuthProbe(db, config.origin, config.secret);
  const cookies = new Map<string, string>();

  async function post(path: string, body: object, retryInvalidTotp = false) {
    const headers = new Headers({ "Content-Type": "application/json", origin: config.origin, cookie: [...cookies.values()].join("; ") });
    const response = await auth.handler(new Request(`${config.origin}/api/auth/${path}`, { method: "POST", headers, body: JSON.stringify(body) }));
    if (!response.ok) {
      if (retryInvalidTotp && response.status === 401) {
        const detail: { code?: string } | null = await response.json().catch(() => null);
        if (detail?.code === "INVALID_CODE") return response;
      }
      if (path === "sign-up/email" && response.status === 422) {
        const detail: { code?: string } | null = await response.json().catch(() => null);
        if (detail?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
          throw new Error("Ese correo ya está registrado. Si ya configuraste el TOTP, inicia sesión. Para una cuenta de prueba nueva, usa otro correo.");
        }
        if (detail?.code === "FAILED_TO_CREATE_USER") {
          throw new Error("Better Auth no pudo crear el usuario en PostgreSQL (HTTP 422). Comprueba que la base local esté migrada y revisa los errores anteriores de la terminal.");
        }
      }
      throw new Error(`El alta no completó ${path} (HTTP ${response.status}).`);
    }
    for (const value of response.headers.getSetCookie()) {
      const pair = value.split(";", 1)[0];
      const name = pair.slice(0, pair.indexOf("="));
      if (/;\s*Max-Age=0(?:;|$)/i.test(value) || pair.endsWith("=")) cookies.delete(name);
      else cookies.set(name, pair);
    }
    return response;
  }

  const signup = await post("sign-up/email", { name: "Propietario de Tomalope", email, password });
  const { user: newUser } = await signup.json() as { user: { id: string } };
  try {
    const result = await post("two-factor/enable", { password });
    const { totpURI } = await result.json() as { totpURI: string };
    let verified = false;
    let retryMessage: string | undefined;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = (await getCode(totpURI, retryMessage)).trim();
      if (!/^\d{6}$/.test(code)) {
        retryMessage = "Ingresa exactamente seis dígitos.";
        continue;
      }
      const response = await post("two-factor/verify-totp", { code }, true);
      if (response.ok) {
        verified = true;
        break;
      }
      retryMessage = "Código incorrecto o vencido. Usa el código vigente de la cuenta que acabas de agregar.";
    }
    if (!verified) throw new Error("No se verificó el código en cinco intentos. Inicia el alta de nuevo y usa la clave nueva.");
    await db.transaction(async (tx) => {
      await tx.delete(session).where(eq(session.userId, newUser.id));
      await tx.insert(userRole).values({ userId: newUser.id, roleCode: OWNER_ROLE });
      // El propietario se crea desde el servidor: no pasa por el enlace de verificación.
      await tx.update(user).set({ emailVerified: true }).where(eq(user.id, newUser.id));
    });
    return newUser.id;
  } catch (error) {
    await db.delete(user).where(eq(user.id, newUser.id));
    throw error;
  }
}

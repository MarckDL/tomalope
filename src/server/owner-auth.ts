import { createAuthProbe, getOwnerSession } from "./auth-probe";
import { getDatabase } from "./db/runtime";
import { sendPasswordEmail } from "./mail";

let auth: ReturnType<typeof createAuthProbe> | undefined;

const isLocal = (hostname: string) => ["localhost", "127.0.0.1", "[::1]"].includes(hostname);

// Sin proveedor de correo, el enlace solo se imprime en un entorno local.
export const isLocalSite = () => isLocal(new URL(ownerAuthConfig().origin).hostname);
export const signUpEnabled = () => Boolean(process.env.EMAIL_API_KEY) || isLocalSite();

export function ownerAuthConfig() {
  const url = new URL(process.env.APP_URL ?? "");
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Configura BETTER_AUTH_SECRET.");
  if (!isLocal(url.hostname)
    && (url.protocol !== "https:" || secret === "tomalope-local-only-synthetic-auth-secret-2026")) {
    throw new Error("El panel publicado requiere HTTPS y un secreto propio.");
  }
  return { origin: url.origin, secret };
}

export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID, clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret, prompt: "select_account" as const } : undefined;
}

export function getOwnerAuth() {
  const { origin, secret } = ownerAuthConfig();
  auth ??= createAuthProbe(getDatabase(), origin, secret, false, signUpEnabled() ? sendPasswordEmail : undefined, googleConfig());
  return auth;
}

export function catalogOwner(headers: Headers) {
  return getOwnerSession(getDatabase(), getOwnerAuth(), headers);
}

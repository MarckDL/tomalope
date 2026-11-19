import { createAuthProbe, getOwnerSession } from "./auth-probe";
import { getDatabase } from "./db/runtime";

let auth: ReturnType<typeof createAuthProbe> | undefined;

export function ownerAuthConfig() {
  const url = new URL(process.env.APP_URL ?? "");
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("Configura BETTER_AUTH_SECRET.");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    && (url.protocol !== "https:" || secret === "tomalope-local-only-synthetic-auth-secret-2026")) {
    throw new Error("El panel publicado requiere HTTPS y un secreto propio.");
  }
  return { origin: url.origin, secret };
}

export function getOwnerAuth() {
  const { origin, secret } = ownerAuthConfig();
  auth ??= createAuthProbe(getDatabase(), origin, secret, false);
  return auth;
}

export function catalogOwner(headers: Headers) {
  return getOwnerSession(getDatabase(), getOwnerAuth(), headers);
}

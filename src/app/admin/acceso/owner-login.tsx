"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";

type State = { challenge: boolean; error?: string };

export function OwnerLogin() {
  const router = useRouter();
  const [state, action, pending] = useActionState(async (previous: State, form: FormData): Promise<State> => {
    const challenge = previous.challenge;
    const body = challenge ? { code: form.get("code") } : { email: form.get("email"), password: form.get("password") };
    try {
      const response = await fetch(`/api/auth/${challenge ? "two-factor/verify-totp" : "sign-in/email"}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      if (response.status === 429) return { challenge, error: "Demasiados intentos. Espera antes de reintentar." };
      if (!response.ok) return { challenge, error: challenge ? "Código inválido o vencido." : "No se pudo iniciar sesión." };
      if (!challenge && (await response.json()).twoFactorRedirect === true) return { challenge: true };
      router.replace("/admin/catalogo");
      router.refresh();
      return { challenge };
    } catch {
      return { challenge, error: "No se pudo conectar. Intenta otra vez." };
    }
  }, { challenge: false } satisfies State);
  return (
    <form action={action} className="editor-form">
      {state.challenge ? <label>Código de autenticación<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label> : <>
        <label>Correo<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
        <label>Contraseña<input name="password" type="password" autoComplete="current-password" maxLength={128} required /></label>
      </>}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Verificando…" : state.challenge ? "Verificar código" : "Continuar"}</button>
    </form>
  );
}

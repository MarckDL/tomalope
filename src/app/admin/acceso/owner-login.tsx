"use client";

import { startTransition, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <form method="post" className="grid gap-3" key={state.challenge ? "code" : "login"} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      {state.challenge ? <Label className="grid gap-1.5">Código de autenticación<Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></Label> : <>
        <Label className="grid gap-1.5">Correo<Input name="email" type="email" autoComplete="username" maxLength={254} required /></Label>
        <Label className="grid gap-1.5">Contraseña<Input name="password" type="password" autoComplete="current-password" maxLength={128} required /></Label>
      </>}
      {state.error && <p className="text-destructive" role="alert">{state.error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Verificando…" : state.challenge ? "Verificar código" : "Continuar"}</Button>
    </form>
  );
}

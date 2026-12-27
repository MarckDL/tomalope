"use client";

import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type State = { sent?: boolean; error?: string };

export function RegisterForm() {
  const [state, action, pending] = useActionState(async (_: State, form: FormData): Promise<State> => {
    try {
      const response = await fetch("/api/auth/sign-up/email", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)),
      });
      if (response.status === 429) return { error: "Demasiados intentos. Espera antes de reintentar." };
      if (!response.ok) return { error: "Revisa los datos: la contraseña necesita entre 10 y 128 caracteres." };
      return { sent: true };
    } catch {
      return { error: "No se pudo conectar. Intenta otra vez." };
    }
  }, {});
  if (state.sent) return <p role="status">Revisa tu correo y abre el enlace para activar la cuenta. En este entorno local el enlace aparece en la terminal del servidor.</p>;
  return (
    <form className="grid gap-3" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <Label className="grid gap-1.5">Nombre<Input name="name" autoComplete="name" maxLength={100} required /></Label>
      <Label className="grid gap-1.5">Correo<Input name="email" type="email" autoComplete="email" maxLength={254} required /></Label>
      <Label className="grid gap-1.5">Contraseña (mínimo 10 caracteres)<Input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required /></Label>
      {state.error && <p className="text-destructive" role="alert">{state.error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Creando…" : "Crear cuenta"}</Button>
    </form>
  );
}

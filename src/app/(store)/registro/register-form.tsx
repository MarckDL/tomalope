"use client";

import { startTransition, useActionState } from "react";
import { AtSign, MailCheck, User } from "lucide-react";
import { Field, FormError, SubmitButton } from "@/components/store/auth-fields";

type State = { sent?: boolean; error?: string };

export function RegisterForm() {
  const [state, action, pending] = useActionState(async (_: State, form: FormData): Promise<State> => {
    try {
      const response = await fetch("/api/auth/sign-up/email", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)),
      });
      if (response.status === 429) return { error: "Demasiados intentos. Espera antes de reintentar." };
      if (!response.ok) return { error: "Revisa el nombre y el correo." };
      return { sent: true };
    } catch {
      return { error: "No se pudo conectar. Intenta otra vez." };
    }
  }, {});
  if (state.sent) return (
    <div role="status" className="grid animate-in justify-items-center gap-3 py-6 text-center zoom-in-95 fade-in">
      <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground"><MailCheck aria-hidden="true" className="size-10" /></span>
      <p className="text-xl font-bold">Revisa tu correo</p>
      <p className="text-muted-foreground">Abre el enlace para crear tu contraseña y activar la cuenta. Vence en una hora.</p>
    </div>
  );
  return (
    <form method="post" className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <Field icon={User} label="Nombre" name="name" step={1} autoComplete="name" maxLength={100} />
      <Field icon={AtSign} label="Correo" name="email" step={2} type="email" autoComplete="email" maxLength={254} />
      <p className="text-sm text-muted-foreground">Te enviaremos un enlace para crear tu contraseña.</p>
      {state.error && <FormError>{state.error}</FormError>}
      <SubmitButton pending={pending} busy="Creando…">Crear cuenta</SubmitButton>
    </form>
  );
}

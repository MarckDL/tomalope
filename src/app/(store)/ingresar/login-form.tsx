"use client";

import { startTransition, useActionState } from "react";
import { useRouter } from "next/navigation";
import { AtSign } from "lucide-react";
import { Field, FormError, PasswordField, SubmitButton } from "@/components/store/auth-fields";

export function LoginForm() {
  const router = useRouter();
  const [error, action, pending] = useActionState(async (_: string, form: FormData) => {
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)),
      });
      if (response.status === 429) return "Demasiados intentos. Espera antes de reintentar.";
      if (response.status === 403) return "Falta verificar tu correo. Te enviamos un enlace nuevo.";
      if (!response.ok) return "Correo o contraseña incorrectos.";
      // Una cuenta con segundo factor es de propietario y entra por el panel.
      router.replace((await response.json()).twoFactorRedirect === true ? "/admin/acceso" : "/cuenta");
      router.refresh();
      return "";
    } catch {
      return "No se pudo conectar. Intenta otra vez.";
    }
  }, "");
  return (
    <form className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <Field icon={AtSign} label="Correo" name="email" step={1} type="email" autoComplete="username" maxLength={254} />
      <PasswordField step={2} autoComplete="current-password" />
      {error && <FormError>{error}</FormError>}
      <SubmitButton pending={pending} busy="Ingresando…">Ingresar</SubmitButton>
    </form>
  );
}

"use client";

import { startTransition, useActionState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormError, PasswordField, SubmitButton } from "@/components/store/auth-fields";

const expired = "El enlace no es válido o venció. Regístrate otra vez con el mismo correo para recibir otro.";

export function PasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, action, pending] = useActionState(async (_: string, form: FormData) => {
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, newPassword: form.get("password") }),
      });
      if (response.status === 429) return "Demasiados intentos. Espera antes de reintentar.";
      if (!response.ok) return expired;
      router.replace("/ingresar?verificado=1");
      return "";
    } catch {
      return "No se pudo conectar. Intenta otra vez.";
    }
  }, token ? "" : expired);
  return (
    <form method="post" className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <PasswordField step={1} minimum={10} autoComplete="new-password" />
      {error && <><FormError>{error}</FormError><Link className="underline" href="/registro">Pedir otro enlace</Link></>}
      <SubmitButton pending={pending} busy="Guardando…">Activar cuenta</SubmitButton>
    </form>
  );
}

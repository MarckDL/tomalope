"use client";

import { startTransition, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <form className="grid gap-3" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <Label className="grid gap-1.5">Correo<Input name="email" type="email" autoComplete="username" maxLength={254} required /></Label>
      <Label className="grid gap-1.5">Contraseña<Input name="password" type="password" autoComplete="current-password" maxLength={128} required /></Label>
      {error && <p className="text-destructive" role="alert">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Ingresando…" : "Ingresar"}</Button>
    </form>
  );
}

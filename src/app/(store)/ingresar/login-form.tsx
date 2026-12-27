"use client";

import { startTransition, useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AtSign, Check } from "lucide-react";
import { Field, FormError, PasswordField, SubmitButton } from "@/components/store/auth-fields";
import { Button } from "@/components/ui/button";

type State = { error?: string; done?: boolean };

export function LoginForm({ back = "/cuenta" }: { back?: string }) {
  const router = useRouter();
  const [{ error, done }, action, pending] = useActionState(async (_: State, form: FormData): Promise<State> => {
    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)),
      });
      if (response.status === 429) return { error: "Demasiados intentos. Espera antes de reintentar." };
      if (response.status === 403) return { error: "Falta verificar tu correo. Te enviamos un enlace nuevo." };
      if (!response.ok) return { error: "Correo o contraseña incorrectos." };
      // Una cuenta con segundo factor es de propietario y entra por el panel.
      if ((await response.json()).twoFactorRedirect === true) {
        router.replace("/admin/acceso");
        return {};
      }
      return { done: true };
    } catch {
      return { error: "No se pudo conectar. Intenta otra vez." };
    }
  }, {});

  // Deja ver la bolsa guardando las compras antes de cambiar de página.
  useEffect(() => {
    if (!done) return;
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 800;
    const timer = setTimeout(() => { router.replace(back); router.refresh(); }, wait);
    return () => clearTimeout(timer);
  }, [done, router, back]);
  return (
    <form method="post" className="grid gap-4" data-state={done ? "done" : pending ? "pending" : error ? "error" : undefined} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }}>
      <Field icon={AtSign} label="Correo" name="email" step={1} type="email" autoComplete="username" maxLength={254} />
      <PasswordField step={2} autoComplete="current-password" />
      {error && <FormError>{error}</FormError>}
      {done
        ? <Button type="button" disabled className="mt-1 h-12 animate-in rounded-full text-base font-semibold duration-300 zoom-in-95 disabled:opacity-100"><Check aria-hidden="true" />¡Listo!</Button>
        : <SubmitButton pending={pending} busy="Ingresando…">Ingresar</SubmitButton>}
      <p role="status" className="sr-only">{done ? "Sesión iniciada." : ""}</p>
    </form>
  );
}

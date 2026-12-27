"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SignOutButton({ to = "/admin/acceso", variant }: { to?: "/admin/acceso" | "/ingresar"; variant?: "outline" }) {
  const router = useRouter();
  const [error, action, pending] = useActionState(async () => {
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (response.ok) {
        router.replace(to);
        router.refresh();
        return "";
      }
    } catch { /* Show the same message if the network is unavailable. */ }
    return "No se pudo cerrar la sesión.";
  }, "");
  return <form action={action}><Button variant={variant} disabled={pending}>{pending ? "Cerrando…" : "Cerrar sesión"}</Button>{error && <p role="alert">{error}</p>}</form>;
}

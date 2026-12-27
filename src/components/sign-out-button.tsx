"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export async function signOut() {
  try {
    return (await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).ok;
  } catch {
    return false;
  }
}

export function SignOutButton({ to = "/admin/acceso", variant }: { to?: "/admin/acceso" | "/ingresar"; variant?: "outline" }) {
  const router = useRouter();
  const [error, action, pending] = useActionState(async () => {
    if (await signOut()) {
      router.replace(to);
      router.refresh();
      return "";
    }
    return "No se pudo cerrar la sesión.";
  }, "");
  return <form action={action}><Button variant={variant} disabled={pending}>{pending ? "Cerrando…" : "Cerrar sesión"}</Button>{error && <p role="alert">{error}</p>}</form>;
}

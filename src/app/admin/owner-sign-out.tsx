"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";

export function OwnerSignOut() {
  const router = useRouter();
  const [error, action, pending] = useActionState(async () => {
    try {
      const response = await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (response.ok) {
        router.replace("/admin/acceso");
        router.refresh();
        return "";
      }
    } catch { /* Show the same message if the network is unavailable. */ }
    return "No se pudo cerrar la sesión.";
  }, "");
  return <form action={action}><button className="action-button" disabled={pending}>{pending ? "Cerrando…" : "Cerrar sesión"}</button>{error && <p role="alert">{error}</p>}</form>;
}

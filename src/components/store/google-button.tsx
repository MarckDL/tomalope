"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function GoogleButton({ back = "/cuenta" }: { back?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  // Al volver atrás desde Google la página se restaura tal cual: el botón debe reactivarse.
  useEffect(() => {
    const reset = () => setState("idle");
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  async function signIn() {
    setState("busy");
    try {
      const response = await fetch("/api/auth/sign-in/social", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google", callbackURL: back, errorCallbackURL: "/ingresar?google=1" }),
      });
      const { url } = await response.json() as { url?: string };
      if (!response.ok || !url) throw new Error();
      window.location.assign(url);
    } catch {
      setState("error");
    }
  }
  return (
    <div className="grid gap-3">
      <p aria-hidden="true" className="flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">o</p>
      <Button type="button" variant="outline" disabled={state === "busy"} onClick={signIn} className="h-12 rounded-full text-base font-semibold">
        <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.800 2.400 30.300 0 24 0 14.600 0 6.500 5.400 2.600 13.200l7.900 6.200C12.400 13.700 17.700 9.500 24 9.5z" />
          <path fill="#4285F4" d="M46.100 24.500c0-1.600-.100-3.100-.400-4.500H24v9h12.400c-.500 2.900-2.200 5.300-4.700 7l7.600 5.900c4.400-4.100 6.800-10.100 6.800-17.400z" />
          <path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-7.900-6.200a24 24 0 0 0 0 21.600z" />
          <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.600-5.900c-2.100 1.400-4.900 2.300-8.300 2.300-6.300 0-11.600-4.200-13.500-10l-7.900 6.200C6.500 42.600 14.600 48 24 48z" />
        </svg>
        {state === "busy" ? "Abriendo Google…" : "Continuar con Google"}
      </Button>
      {state === "error" && <p role="alert" className="text-destructive">No se pudo abrir Google. Intenta otra vez.</p>}
    </div>
  );
}

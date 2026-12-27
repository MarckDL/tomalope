"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { EditState } from "./actions";

export function EditorForm({ action, title, label = title, clearOnSuccess = false, confirm, children }: {
  action: (state: EditState, form: FormData) => Promise<EditState>; title: string; label?: string; clearOnSuccess?: boolean; confirm?: string; children?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    // Tras un error se conserva lo escrito a mano; solo un guardado correcto lo olvida.
    if (!state.message) return;
    if (clearOnSuccess) ref.current?.reset();
    ref.current?.querySelectorAll("[data-edited]").forEach((field) => field.removeAttribute("data-edited"));
  }, [clearOnSuccess, state]);
  const [confirming, setConfirming] = useState<FormData | null>(null);
  const archiving = title.startsWith("Archivar");
  return <form ref={ref} className="my-6 grid max-w-xl gap-3" aria-label={label} onSubmit={(event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (confirm && (data.get("status") ?? "archived") === "archived") setConfirming(data);
    else startTransition(() => run(data));
  }}>
    {children}
    <Button type="submit" variant={archiving ? "outline" : "default"} className={archiving ? "justify-self-start border-destructive text-destructive hover:text-destructive" : "justify-self-start"} disabled={pending}>{pending ? "Guardando…" : title}</Button>
    {state.error && <p role="alert" className="animate-in text-destructive fade-in">{state.error}</p>}
    {state.message && <p role="status" className="animate-in text-link fade-in">{state.message}</p>}
    {confirm && <AlertDialog open={confirming !== null} onOpenChange={(open) => { if (!open) setConfirming(null); }}>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>Confirmar archivo</AlertDialogTitle><AlertDialogDescription>{confirm}</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => { const data = confirming; if (data) startTransition(() => run(data)); }}>Archivar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>}
  </form>;
}

"use client";

import { useActionState, type ReactNode } from "react";
import type { EditState } from "./actions";

export function EditorForm({ action, title, label = title, children }: {
  action: (state: EditState, form: FormData) => Promise<EditState>; title: string; label?: string; children?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  return <form action={run} className="editor-form" aria-label={label}>
    {children}
    <button type="submit" disabled={pending}>{pending ? "Guardando…" : title}</button>
    {state.error && <p role="alert" className="form-error">{state.error}</p>}
    {state.message && <p role="status">{state.message}</p>}
  </form>;
}

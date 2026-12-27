"use client";

import { startTransition, useActionState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveName, type ProfileState } from "./actions";

export function ProfileForm({ name }: { name: string }) {
  const [{ error, message }, action, pending] = useActionState(saveName, {} as ProfileState);
  return (
    // onSubmit evita que React vacíe el campo tras un error.
    <form className="grid gap-4" onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => action(data));
    }} method="post">
      <Label className="grid gap-1.5">Nombre<Input name="name" defaultValue={name} required maxLength={100} autoComplete="name" className="bg-card" /></Label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {message && <p role="status" className="text-link">{message}</p>}
      <Button type="submit" disabled={pending} className="justify-self-end bg-foreground text-background hover:bg-foreground/85"><Save aria-hidden="true" />{pending ? "Guardando…" : "Guardar cambios"}</Button>
    </form>
  );
}

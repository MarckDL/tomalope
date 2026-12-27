"use client";

import { useState, type ComponentProps } from "react";
import { ArrowRight, Check, Eye, EyeOff, LoaderCircle, Lock, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Field({ icon: Icon, label, step, children, ...props }: ComponentProps<"input"> & { icon: LucideIcon; label: string; step: number }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={props.name}>{label}</Label>
      <div className="group relative">
        <Icon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-link" />
        <Input id={props.name} data-step={step} className="peer h-12 rounded-xl pr-12 pl-11 md:text-base" required {...props} />
        {children ?? <Check aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 scale-0 text-link transition-transform peer-user-valid:scale-100" />}
      </div>
    </div>
  );
}

export function PasswordField({ step, minimum, ...props }: ComponentProps<"input"> & { step: number; minimum?: number }) {
  const [visible, setVisible] = useState(false);
  const [length, setLength] = useState(0);
  return (
    <div className="grid gap-2">
      <Field icon={Lock} label="Contraseña" name="password" step={step} type={visible ? "text" : "password"} minLength={minimum} maxLength={128}
        aria-describedby={minimum ? "password-hint" : undefined} onChange={(event) => setLength(event.currentTarget.value.length)} {...props}>
        <button type="button" aria-label="Mostrar contraseña" aria-pressed={visible} onClick={() => setVisible(!visible)}
          className="absolute top-0.5 right-0.5 grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground">
          {visible ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
        </button>
      </Field>
      {minimum && <>
        <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out" style={{ transform: `scaleX(${Math.min(length / minimum, 1)})` }} />
        </div>
        <p id="password-hint" className="text-sm text-muted-foreground">
          {length >= minimum ? "Listo, cumple el mínimo." : length ? `Te faltan ${minimum - length} caracteres.` : `Mínimo ${minimum} caracteres.`}
        </p>
      </>}
    </div>
  );
}

export function FormError({ children }: { children: string }) {
  return <p role="alert" className="animate-in rounded-xl bg-destructive/10 p-3 text-destructive fade-in slide-in-from-top-2">{children}</p>;
}

export function SubmitButton({ pending, busy, children }: { pending: boolean; busy: string; children: string }) {
  return (
    <Button type="submit" disabled={pending} className="group mt-1 h-12 rounded-full text-base font-semibold active:scale-[0.98]">
      {pending ? <><LoaderCircle aria-hidden="true" className="animate-spin" />{busy}</>
        : <>{children}<ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></>}
    </Button>
  );
}

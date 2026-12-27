"use client";

import { Minus, Plus } from "lucide-react";

export function QuantityStepper({ value, max, disabled, label, onChange }: {
  value: number; max: number; disabled?: boolean; label: string; onChange: (value: number) => void;
}) {
  const button = "grid size-11 place-items-center transition-colors hover:bg-muted disabled:opacity-35";
  return (
    <div role="group" aria-label={label} className="inline-flex items-center overflow-hidden rounded-lg border border-input bg-card">
      <button type="button" aria-label="Quitar una unidad" className={button} disabled={disabled || value <= 1} onClick={() => onChange(Math.min(value - 1, Math.max(max, 1)))}><Minus aria-hidden="true" className="size-4" /></button>
      <span aria-live="polite" className="min-w-10 border-x border-input text-center leading-11 font-bold tabular-nums">{value}</span>
      <button type="button" aria-label="Agregar una unidad" className={button} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}><Plus aria-hidden="true" className="size-4" /></button>
    </div>
  );
}

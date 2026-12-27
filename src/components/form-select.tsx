"use client";

import { useId, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Radix no admite un valor vacío: este centinela representa "Todas" y se envía como "".
const EMPTY = "__empty__";

export function FormSelect({ label, name, options, defaultValue = "", emptyLabel, placeholder, required, onChange }: {
  label: string; name: string; options: { value: string; label: string }[];
  defaultValue?: string; emptyLabel?: string; placeholder?: string; required?: boolean; onChange?: (value: string) => void;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  // Sigue a la URL sin volver a montarse, para no perder el foco.
  const [seen, setSeen] = useState(defaultValue);
  if (seen !== defaultValue) {
    setSeen(defaultValue);
    setValue(defaultValue);
  }
  const current = options.find((option) => option.value === value)?.label ?? emptyLabel;
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <Label htmlFor={id} className="capitalize">{label}</Label>
      {emptyLabel && <input type="hidden" name={name} value={value} />}
      <Select name={emptyLabel ? undefined : name} required={required} value={value || (emptyLabel ? EMPTY : "")}
        onValueChange={(next) => {
          const value = next === EMPTY ? "" : next;
          setValue(value);
          onChange?.(value);
        }}>
        <SelectTrigger id={id} className="w-full"><SelectValue placeholder={placeholder}>{current}</SelectValue></SelectTrigger>
        <SelectContent>
          {emptyLabel && <SelectItem value={EMPTY}>{emptyLabel}</SelectItem>}
          {options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

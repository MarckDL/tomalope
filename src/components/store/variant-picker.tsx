"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import type { ProductView } from "@/modules/catalog/application/product-view";

export function VariantPicker({ legend, variants, selected, onSelect }: {
  legend: string; variants: ProductView["variants"]; selected: number; onSelect: (index: number) => void;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {variants.map((option, index) => (
          <label className="relative inline-flex max-w-full cursor-pointer" key={option.label}>
            <input type="radio" name={name} value={option.label} checked={index === selected} onChange={() => onSelect(index)} className="peer absolute opacity-0" />
            <span className={cn("grid min-h-11 place-items-center rounded-lg border border-input bg-card px-3.5 wrap-anywhere transition-colors duration-200 hover:border-link peer-checked:border-link peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring", !option.available && "border-dashed line-through")}>{option.label}</span>
            {!option.available && <span className="sr-only">, agotado</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

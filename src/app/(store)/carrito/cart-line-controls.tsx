"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { QuantityStepper } from "@/components/store/quantity-stepper";
import { removeCartLine, setCartQuantity, type CartState } from "./actions";

export function CartLineControls({ variantId, name, quantity, limit }: { variantId: string; name: string; quantity: number; limit: number }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (action: () => Promise<CartState>) => start(async () => {
    const result = await action();
    if (result.login) return router.push("/ingresar?volver=/carrito");
    setError(result.error);
  });
  return (
    <div className="flex flex-wrap items-center gap-4">
      {limit > 0 && <QuantityStepper label={`Cantidad de ${name}`} value={quantity} max={limit} disabled={pending} onChange={(next) => run(() => setCartQuantity(variantId, next))} />}
      {limit > 0 && <span className="text-xs text-muted-foreground">Máx. {limit} {limit === 1 ? "unidad" : "unidades"}</span>}
      <button type="button" aria-label={`Eliminar ${name}`} disabled={pending} onClick={() => run(() => removeCartLine(variantId))}
        className="min-h-11 text-xs font-bold tracking-wide text-muted-foreground uppercase underline hover:text-destructive">Eliminar</button>
      {error && <p role="alert" className="basis-full text-destructive">{error}</p>}
    </div>
  );
}

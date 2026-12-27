"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ShoppingCart } from "lucide-react";
import { addToCart } from "@/app/(store)/carrito/actions";
import { Button } from "@/components/ui/button";
import type { Photo, ProductView } from "@/modules/catalog/application/product-view";
import { useCartToast } from "./cart-toast";
import { QuantityStepper } from "./quantity-stepper";

type Item = { slug: string; name: string; photo?: Photo; variant: ProductView["variants"][number] };

/** Agrega y avisa. Sin sesión lleva a ingresar y vuelve a la ficha del producto. */
export function useAddToCart() {
  const router = useRouter();
  const notify = useCartToast();
  const [pending, start] = useTransition();
  const add = ({ slug, name, photo, variant }: Item, quantity: number, onAdded?: () => void) => start(async () => {
    const result = await addToCart(variant.id!, quantity).catch(() => ({ login: false, error: "No se pudo conectar. Intenta otra vez." }));
    if ("login" in result && result.login) return router.push(`/ingresar?volver=/producto/${slug}`);
    if (result.error) return notify({ title: "No se agregó al carrito", detail: `${name}. ${result.error}`, photo, error: true });
    notify({ title: "Agregado al carrito con éxito", detail: `${name} · ${variant.label} · ${quantity} ${quantity === 1 ? "unidad" : "unidades"}`, photo });
    onAdded?.();
  });
  return { add, pending };
}

export function AddToCart({ onAdded, ...item }: Item & { onAdded?: () => void }) {
  const { add, pending } = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const stock = item.variant.stock ?? 0;
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-3">
        <QuantityStepper label="Cantidad" value={quantity} max={stock} disabled={pending || stock < 1} onChange={setQuantity} />
        <Button type="button" size="lg" className="h-11 min-w-44 flex-1" disabled={pending || stock < 1} onClick={() => add(item, quantity, onAdded)}>
          <ShoppingCart aria-hidden="true" />{stock < 1 ? "Agotado" : pending ? "Agregando…" : "Agregar al carrito"}
        </Button>
      </div>
      {stock > 0 && <p className="text-sm text-muted-foreground">{stock === 1 ? "Queda 1 unidad" : `${stock} unidades disponibles`}</p>}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Photo, ProductView } from "@/modules/catalog/application/product-view";
import { formatPrice } from "@/modules/catalog/format-price";
import { AddToCart, useAddToCart } from "./add-to-cart";
import { ProductPhoto } from "./product-photo";
import { VariantPicker } from "./variant-picker";

export function ProductCard({ product, priority }: {
  product: { slug: string; name: string; category: string; description: string; price: number; available: boolean; photo?: Photo; optionName?: string; variants: ProductView["variants"] };
  priority: boolean;
}) {
  const { slug, name, category, description, price, available, photo, variants } = product;
  const { add, pending } = useAddToCart();
  const [selected, setSelected] = useState(() => Math.max(0, variants.findIndex((item) => item.available)));
  const variant = variants[selected];
  // Con una sola variante no hay nada que elegir: se agrega desde la tarjeta.
  const choose = variants.length > 1;
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const small = photo && { ...photo, src: photo.smallSrc ?? photo.src };

  return (
    <Card className="group h-full gap-0 overflow-hidden py-0 transition duration-300 hover:shadow-xl">
      {/* Sigue siendo un enlace: Ctrl/Cmd+clic y sin JavaScript abren la ficha. */}
      <Link ref={link} href={`/producto/${slug}`} aria-haspopup="dialog" className="relative block h-full rounded-xl text-foreground no-underline"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          opener.current = link.current;
          setOpen(true);
        }}>
        {small && <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <ProductPhoto photo={small} primary={priority} sizes="(min-width: 768px) 270px, 50vw" />
          </div>
        </div>}
        {!available && <span className="absolute top-3 left-3 rounded-sm bg-black px-3 py-1 text-xs font-bold tracking-widest text-white uppercase">Agotado</span>}
        <div className="grid gap-1 p-3">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase wrap-anywhere">{category}</p>
          <h2 className="text-base leading-snug wrap-anywhere">{name}</h2>
          <p className="mt-1 font-bold md:text-lg">Desde {formatPrice(price)}</p>
        </div>
      </Link>
      <div className="px-3 pb-3">
        <Button type="button" className="h-11 w-full" disabled={!available || pending} aria-haspopup={choose ? "dialog" : undefined}
          aria-label={available ? `Agregar ${name} al carrito` : `${name}: agotado`}
          onClick={(event) => {
            if (!choose) return add({ slug, name, photo, variant }, 1);
            opener.current = event.currentTarget;
            setOpen(true);
          }}>
          <ShoppingCart aria-hidden="true" />{!available ? "Agotado" : pending ? "Agregando…" : "Agregar"}
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl sm:grid-cols-2"
          onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}>
          {photo && <div className="relative mt-8 aspect-square overflow-hidden rounded-lg bg-muted sm:mt-0 sm:self-center">
            <ProductPhoto photo={photo} sizes="(min-width: 640px) 300px, calc(100vw - 80px)" />
          </div>}
          <div className="grid min-w-0 content-start gap-3 sm:pt-8">
            <p className="text-sm text-muted-foreground">{category}</p>
            <DialogTitle className="text-2xl leading-tight wrap-anywhere">{name}</DialogTitle>
            <div className="flex flex-wrap items-center gap-3"><p className="text-xl font-bold">{formatPrice(variant?.priceInCents ?? price)}</p>
              <Badge variant={variant?.available ? "default" : "outline"} className={variant?.available ? "" : "border-warning text-warning"}>{variant?.available ? "Disponible" : "Agotado"}</Badge></div>
            <DialogDescription className="line-clamp-4 text-base">{description}</DialogDescription>
            {choose && <VariantPicker legend={product.optionName ?? "Variante"} variants={variants} selected={selected} onSelect={setSelected} />}
            {variant && <AddToCart key={variant.id} slug={slug} name={name} photo={photo} variant={variant} onAdded={() => setOpen(false)} />}
            <Button asChild variant="outline"><Link href={`/producto/${slug}`}>Ver ficha completa</Link></Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

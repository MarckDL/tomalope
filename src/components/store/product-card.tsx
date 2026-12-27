"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Photo } from "@/modules/catalog/application/product-view";
import { formatPrice } from "@/modules/catalog/format-price";
import { ProductPhoto } from "./product-photo";

export function ProductCard({ product, priority }: {
  product: { slug: string; name: string; category: string; description: string; price: number; available: boolean; photo?: Photo };
  priority: boolean;
}) {
  const { slug, name, category, description, price, available, photo } = product;
  const [open, setOpen] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  const small = photo && { ...photo, src: photo.smallSrc ?? photo.src };
  const stock = <Badge variant={available ? "default" : "outline"} className={available ? "" : "border-warning text-warning"}>{available ? "Disponible" : "Agotado"}</Badge>;

  return (
    <Card className="group h-full gap-0 py-0 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Sigue siendo un enlace: Ctrl/Cmd+clic y sin JavaScript abren la ficha. */}
      <Link ref={link} href={`/producto/${slug}`} aria-haspopup="dialog" className="block h-full rounded-xl p-2 text-foreground no-underline"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(true);
        }}>
        {small && <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <ProductPhoto photo={small} primary={priority} sizes="(min-width: 768px) 270px, 50vw" />
          </div>
        </div>}
        <h2 className="mt-2 mb-1 text-lg leading-snug wrap-anywhere">{name}</h2>
        <p className="mb-2">Desde {formatPrice(price)}</p>
        {stock}
      </Link>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-2xl sm:grid-cols-2"
          onCloseAutoFocus={(event) => { event.preventDefault(); link.current?.focus(); }}>
          {photo && <div className="relative mt-8 aspect-square overflow-hidden rounded-lg bg-muted sm:mt-0 sm:self-center">
            <ProductPhoto photo={photo} sizes="(min-width: 640px) 300px, calc(100vw - 80px)" />
          </div>}
          <div className="grid min-w-0 content-start gap-3 sm:pt-8">
            <p className="text-sm text-muted-foreground">{category}</p>
            <DialogTitle className="text-2xl leading-tight wrap-anywhere">{name}</DialogTitle>
            <div className="flex flex-wrap items-center gap-3"><p className="text-xl font-bold">Desde {formatPrice(price)}</p>{stock}</div>
            <DialogDescription className="line-clamp-5 text-base">{description}</DialogDescription>
            <Button asChild><Link href={`/producto/${slug}`}>Ver ficha completa</Link></Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

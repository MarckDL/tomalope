"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProductView } from "@/modules/catalog/application/product-view";
import { ProductPhoto } from "./product-photo";
import { formatPrice } from "@/modules/catalog/format-price";

export function ProductDetails({ product, demo = false }: { product: ProductView; demo?: boolean }) {
  const [imageIndex, setImageIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const image = product.images[imageIndex];
  const variant = product.variants[variantIndex];

  return (
    <article className="grid gap-x-16 gap-y-4 md:grid-cols-[1.12fr_1fr]">
      <nav className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground md:col-span-2 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center" aria-label="Ruta">
        <Link href="/">Inicio</Link><span aria-hidden="true">/</span>
        <Link href="/catalogo">Catálogo</Link><span aria-hidden="true">/</span>
        {product.categorySlug ? <Link href={`/catalogo?categoria=${product.categorySlug}`}>{product.category}</Link> : <span>{product.category}</span>}
      </nav>
      <div className="min-w-0 md:flex md:flex-row-reverse md:items-start md:gap-3" role="group" aria-label="Fotos del producto">
        <div className="group relative aspect-square overflow-hidden rounded-2xl bg-muted pointer-fine:cursor-zoom-in md:min-w-0 md:flex-1" onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--zoom-at", `${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`);
        }}>
          {image && <div key={image.src} className="absolute inset-0 animate-in duration-300 fade-in">
            <div className="absolute inset-0 origin-(--zoom-at) transition-transform duration-200 pointer-fine:group-hover:scale-[2.2]">
              <ProductPhoto photo={image} primary={imageIndex === 0} sizes="(min-width: 768px) 1200px, calc(100vw - 32px)" />
            </div>
          </div>}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 md:mt-0 md:flex-col">
          {product.images.map((photo, index) => (
            <button key={photo.src} type="button" aria-label={photo.label} aria-pressed={imageIndex === index} onClick={() => setImageIndex(index)}
              className="size-15 overflow-hidden rounded-lg border-2 border-input bg-card transition hover:-translate-y-0.5 aria-pressed:border-link aria-pressed:ring-1 aria-pressed:ring-link">
              <Image src={photo.smallSrc ?? photo.src} alt="" width={72} height={64} className="size-full object-cover" unoptimized={Boolean(photo.smallSrc)} />
            </button>
          ))}
        </div>
      </div>
      <div className="min-w-0">
        <h1>{product.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2" role="status">
          <p key={variant.priceInCents} className="animate-in text-2xl font-bold duration-300 fade-in">{formatPrice(variant.priceInCents)}</p>
          <Badge variant={variant.available ? "default" : "outline"} className={variant.available ? "" : "border-warning text-warning"}>
            {variant.available ? "Disponible" : "Agotado"}
          </Badge>
        </div>
        <p className="mt-4 max-w-[42ch] text-muted-foreground">{product.description}</p>
        <fieldset className="mt-6 min-w-0">
          <legend className="mb-2 font-bold">{demo ? "Capacidad" : product.optionName ?? "Variante"}</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((option, index) => (
              <label className="relative inline-flex max-w-full cursor-pointer" key={option.label}>
                <input type="radio" name="variant" value={option.label} checked={index === variantIndex} onChange={() => setVariantIndex(index)} className="peer absolute opacity-0" />
                <span className={cn("grid min-h-11 place-items-center rounded-lg border border-input bg-card px-3.5 wrap-anywhere transition-colors duration-200 hover:border-link peer-checked:border-link peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring", !option.available && "border-dashed line-through")}>{option.label}</span>
                {!option.available && <span className="sr-only">, agotado</span>}
              </label>
            ))}
          </div>
        </fieldset>
        {demo && <div className="mt-6 border-t pt-6">
          <Button type="button" size="lg" className="h-12 w-full" disabled aria-describedby="demo-message">Añadir al carrito</Button>
          <p id="demo-message" className="mt-2 text-sm text-muted-foreground">Producto ficticio. Las compras están deshabilitadas en esta demo.</p>
        </div>}
      </div>
    </article>
  );
}

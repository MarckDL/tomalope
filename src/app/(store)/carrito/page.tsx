import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { readCart } from "@/modules/cart/cart";
import { formatPrice } from "@/modules/catalog/format-price";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";
import { CartLineControls } from "./cart-line-controls";

export const metadata: Metadata = { title: "Bolsa de compras · Tómalo.pe" };

export default async function CartPage() {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar?volver=/carrito");
  const { lines, subtotal } = await readCart(getDatabase(), session.user.id);

  if (!lines.length) return (
    <div className="grid justify-items-center gap-4 py-12 text-center">
      <span className="grid size-24 place-items-center rounded-full bg-muted text-muted-foreground"><ShoppingBag aria-hidden="true" className="size-10" strokeWidth={1.5} /></span>
      <h1 className="text-2xl">Tu bolsa de compras está vacía</h1>
      <p className="max-w-sm text-muted-foreground">Explora el catálogo y encuentra lo que buscas.</p>
      <Button asChild size="lg" className="rounded-full px-8"><Link href="/catalogo">Explorar productos</Link></Button>
    </div>
  );

  const units = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] lg:gap-10">
      <h1 className="text-2xl font-bold lg:col-span-2">Bolsa de compras <span className="font-normal text-muted-foreground">({units} {units === 1 ? "producto" : "productos"})</span></h1>
      <Card className="gap-0 py-0">
      <ul className="divide-y">
        {lines.map((line) => (
          <li key={line.variantId}>
            <div className="flex items-start gap-4 p-4 md:p-5">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-28">
                {line.photo && <Image src={line.photo.smallSrc ?? line.photo.src} alt="" fill sizes="112px" className="object-cover" unoptimized />}
              </div>
              <div className="grid min-w-0 flex-1 gap-2">
                <div className="flex flex-wrap items-start justify-between gap-x-4">
                  <h2 className="text-lg leading-snug wrap-anywhere">{line.slug ? <Link href={`/producto/${line.slug}`} className="text-foreground no-underline hover:underline">{line.name}</Link> : line.name}</h2>
                  <p className="text-right"><span className="block text-xl font-bold">{formatPrice(line.total)}</span>
                    {line.quantity > 1 && <span className="text-xs text-muted-foreground">c/u {formatPrice(line.price)}</span>}</p>
                </div>
                {line.options && <p className="text-sm text-muted-foreground wrap-anywhere">{line.options}</p>}
                {line.problem && <p className="text-sm font-medium text-destructive">{line.problem}</p>}
                <CartLineControls variantId={line.variantId} name={line.name} quantity={line.quantity} limit={line.limit} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      </Card>
      <section aria-labelledby="resumen" className="grid gap-3 lg:sticky lg:top-6">
        <h2 id="resumen" className="text-xl font-bold">Resumen de la orden</h2>
        <Card className="gap-4 p-5">
          <dl className="grid gap-3">
            <div className="flex justify-between gap-3"><dt>Productos ({units})</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex items-baseline justify-between gap-3 border-t pt-3 font-bold"><dt>Total:</dt><dd className="text-2xl">{formatPrice(subtotal)}</dd></div>
          </dl>
          {lines.some((line) => line.problem)
            ? <p className="text-sm text-destructive">Corrige los productos marcados para continuar.</p>
            : <Button asChild size="lg" className="h-12 rounded-full"><Link href="/comprar">Continuar compra</Link></Button>}
          <p className="text-sm text-muted-foreground">El envío se calcula en el siguiente paso.</p>
        </Card>
      </section>
    </div>
  );
}

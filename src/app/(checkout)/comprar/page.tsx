import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Truck } from "lucide-react";
import { CheckoutSteps } from "@/components/store/checkout-steps";
import { DeliveryAddress } from "@/components/store/delivery-address";
import { ConfirmButton } from "@/components/store/order-buttons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { readCart } from "@/modules/cart/cart";
import { HOLD_MINUTES } from "@/modules/orders/orders";
import { formatPrice } from "@/modules/catalog/format-price";
import { readAddress } from "@/modules/shipping/address";
import { shippingQuote } from "@/modules/shipping/quote";
import { districtsOf } from "@/modules/shipping/ubigeo";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";

export const metadata: Metadata = { title: "Entrega · Tómalo.pe" };

export default async function CheckoutPage() {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar?volver=/comprar");
  const db = getDatabase();
  const [{ lines, subtotal }, saved] = await Promise.all([readCart(db, session.user.id), readAddress(db, session.user.id)]);
  if (!lines.length || lines.some((line) => line.problem)) redirect("/carrito");
  // Una dirección guardada antes de tener el ubigeo puede no existir en él: se vuelve a pedir.
  const address = saved && districtsOf(saved.department, saved.province).includes(saved.district) ? saved : undefined;
  const shipping = address && shippingQuote(address, subtotal);
  const units = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <div className="grid gap-8">
      <CheckoutSteps current={1} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        <h1 className="sr-only">Entrega</h1>
        <div className="grid gap-5">
          <Card className="gap-4 p-5">
            <h2 className="text-xl font-bold">¿Dónde recibes tu pedido?</h2>
            <DeliveryAddress address={address} name={session.user.name} />
          </Card>
          <Card className="gap-4 p-5">
            <h2 className="text-xl font-bold">Método de entrega</h2>
            {shipping ? (
              <p className="flex items-center gap-3 rounded-xl border-2 border-primary p-4">
                <Truck aria-hidden="true" className="size-6 shrink-0 text-link" />
                <span className="min-w-0 flex-1"><span className="block font-semibold">Envío a domicilio</span><span className="block text-sm text-muted-foreground">{shipping.label}</span></span>
                {shipping.cents > 0 && <span className="shrink-0 font-bold">{formatPrice(shipping.cents)}</span>}
              </p>
            ) : <p className="text-muted-foreground">Guarda tu dirección para ver el costo de envío.</p>}
          </Card>
          <Card className="gap-3 p-5">
            <h2 className="text-xl font-bold">Tus productos</h2>
            <ul className="divide-y">
              {lines.map((line) => (
                <li key={line.variantId} className="flex items-center gap-3 py-3">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {line.photo && <Image src={line.photo.smallSrc ?? line.photo.src} alt="" fill sizes="64px" className="object-cover" unoptimized />}
                  </span>
                  <span className="min-w-0 flex-1 wrap-anywhere"><span className="block font-semibold">{line.name}</span>
                    <span className="block text-sm text-muted-foreground">{[line.options, `Cantidad: ${line.quantity}`].filter(Boolean).join(" · ")}</span></span>
                  <span className="shrink-0 font-semibold">{formatPrice(line.total)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <section aria-labelledby="resumen" className="grid gap-3 lg:sticky lg:top-6">
          <h2 id="resumen" className="text-xl font-bold">Resumen de la orden</h2>
          <Card className="gap-4 p-5">
            <dl className="grid gap-3">
              <div className="flex justify-between gap-3"><dt>Productos ({units})</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between gap-3"><dt>Envío</dt><dd className="text-right">{!shipping ? "Por calcular" : shipping.cents ? formatPrice(shipping.cents) : shipping.label}</dd></div>
              <div className="flex items-baseline justify-between gap-3 border-t pt-3 font-bold"><dt>{shipping ? "Total:" : "Total sin envío:"}</dt><dd className="text-2xl">{formatPrice(subtotal + (shipping?.cents ?? 0))}</dd></div>
            </dl>
            <ConfirmButton total={shipping && subtotal + shipping.cents} />
            <p className="text-sm text-muted-foreground">Al continuar reservamos tus productos durante {HOLD_MINUTES} minutos.</p>
            <Button asChild variant="link"><Link href="/carrito">Volver a la bolsa</Link></Button>
          </Card>
        </section>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { CheckoutSteps } from "@/components/store/checkout-steps";
import { CancelButton, PaymentButtons } from "@/components/store/order-buttons";
import { Delivery, OrderItems, Totals } from "@/components/store/order-summary";
import { Card } from "@/components/ui/card";
import { dateTime } from "@/modules/orders/labels";
import { readOrder, releaseExpired } from "@/modules/orders/orders";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth, isLocalSite } from "@/server/owner-auth";

export const metadata: Metadata = { title: "Pago · Tómalo.pe" };

export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar?volver=/carrito");
  const db = getDatabase();
  await releaseExpired(db);
  const order = await readOrder(db, session.user.id, (await params).id);
  if (!order) notFound();
  if (order.status !== "pending") redirect(`/pedidos/${order.id}`);
  return (
    <div className="grid gap-8">
      <CheckoutSteps current={2} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)]">
        <h1 className="sr-only">Pago del pedido {order.number}</h1>
        <div className="grid gap-5">
          <Card className="gap-4 p-5">
            <h2 className="text-xl font-bold">Paga tu pedido N.° {order.number}</h2>
            <p>Tus productos están reservados hasta: <strong>{dateTime(order.expiresAt)}</strong></p>
            <PaymentButtons orderId={order.id} simulated={isLocalSite()} />
          </Card>
          <Delivery address={order.address} />
        </div>
        <section aria-labelledby="resumen" className="grid gap-3 lg:sticky lg:top-6">
          <h2 id="resumen" className="text-xl font-bold">Resumen de la orden</h2>
          <Card className="gap-4 p-5">
            <OrderItems items={order.items} />
            <Totals {...order} />
            <CancelButton orderId={order.id} />
          </Card>
        </section>
      </div>
    </div>
  );
}

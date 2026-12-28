import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CancelButton } from "@/components/store/order-buttons";
import { Delivery, OrderItems, Totals } from "@/components/store/order-summary";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { dateTime, EVENT, STATUS } from "@/modules/orders/labels";
import { readOrder, releaseExpired } from "@/modules/orders/orders";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";

export const metadata: Metadata = { title: "Pedido · Tómalo.pe" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar");
  const db = getDatabase();
  await releaseExpired(db);
  const order = await readOrder(db, session.user.id, (await params).id);
  if (!order) notFound();
  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div>
        <h1>Pedido N.° {order.number}</h1>
        <p className="mt-1 text-muted-foreground">Estado: <strong className="text-foreground">{STATUS[order.status]}</strong></p>
      </div>
      {order.status === "pending" && <Button asChild size="lg" className="justify-self-start rounded-full"><Link href={`/pagar/${order.id}`}>Continuar con el pago</Link></Button>}
      <Card className="gap-3 p-5">
        <h2 className="text-xl font-bold">Productos</h2>
        <OrderItems items={order.items} />
        <Totals {...order} />
      </Card>
      <Delivery address={order.address} />
      <Card className="gap-3 p-5">
        <h2 className="text-xl font-bold">Historial</h2>
        <ol className="grid gap-2">
          {order.events.map((event) => <li key={event.id} className="flex flex-wrap justify-between gap-x-3"><span>{EVENT[event.kind] ?? event.kind}</span><span className="text-sm text-muted-foreground">{dateTime(event.createdAt)}</span></li>)}
        </ol>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline" className="rounded-full"><Link href="/pedidos">Todos mis pedidos</Link></Button>
        {order.status === "pending" && <CancelButton orderId={order.id} />}
      </div>
    </div>
  );
}

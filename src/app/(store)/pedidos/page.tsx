import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/modules/catalog/format-price";
import { dateTime, STATUS } from "@/modules/orders/labels";
import { listOrders, releaseExpired } from "@/modules/orders/orders";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";

export const metadata: Metadata = { title: "Mis pedidos · Tómalo.pe" };

export default async function OrdersPage() {
  const session = await getOwnerAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/ingresar");
  const db = getDatabase();
  await releaseExpired(db);
  const orders = await listOrders(db, session.user.id);
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <h1>Mis pedidos</h1>
      {!orders.length && <div className="grid justify-items-start gap-3"><p className="text-muted-foreground">Todavía no tienes pedidos.</p><Button asChild className="rounded-full"><Link href="/catalogo">Explorar productos</Link></Button></div>}
      <ul className="grid gap-3">
        {orders.map((order) => (
          <li key={order.id}>
            <Link href={`/pedidos/${order.id}`} className="block text-foreground no-underline">
              <Card className="flex-row flex-wrap items-center justify-between gap-3 p-5 hover:border-primary">
                <span><span className="block font-bold">Pedido N.° {order.number}</span><span className="block text-sm text-muted-foreground">{dateTime(order.createdAt)}</span></span>
                <Badge variant={order.status === "paid" ? "default" : "outline"}>{STATUS[order.status]}</Badge>
                <span className="font-bold">{formatPrice(order.subtotal + order.shipping)}</span>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

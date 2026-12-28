import { Card } from "@/components/ui/card";
import { formatPrice } from "@/modules/catalog/format-price";

type Item = { variantId: string; name: string; options: string; quantity: number; price: number };

export function OrderItems({ items }: { items: Item[] }) {
  return (
    <ul className="divide-y">
      {items.map((item) => (
        <li key={item.variantId} className="flex justify-between gap-3 py-3">
          <span className="min-w-0 wrap-anywhere"><span className="block font-semibold">{item.name}</span>
            <span className="block text-sm text-muted-foreground">{[item.options, `Cantidad: ${item.quantity}`].filter(Boolean).join(" · ")}</span></span>
          <span className="shrink-0 font-semibold">{formatPrice(item.price * item.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

export function Totals({ subtotal, shipping, shippingLabel }: { subtotal: number; shipping: number; shippingLabel: string }) {
  return (
    <dl className="grid gap-3">
      <div className="flex justify-between gap-3"><dt>Productos</dt><dd>{formatPrice(subtotal)}</dd></div>
      <div className="flex justify-between gap-3"><dt>Envío</dt><dd className="text-right">{shipping ? formatPrice(shipping) : shippingLabel}</dd></div>
      <div className="flex items-baseline justify-between gap-3 border-t pt-3 font-bold"><dt>Total:</dt><dd className="text-2xl">{formatPrice(subtotal + shipping)}</dd></div>
    </dl>
  );
}

export function Delivery({ address }: { address: { line: string; district: string; province: string; department: string; recipient: string; phone: string; reference: string } }) {
  return (
    <Card className="gap-1 p-5">
      <h2 className="mb-2 text-xl font-bold">Entrega</h2>
      <address className="not-italic wrap-anywhere">
        <span className="block font-semibold">{address.line}</span>
        <span className="block text-muted-foreground">{address.district}, {address.province}, {address.department}</span>
        {address.reference && <span className="block text-muted-foreground">{address.reference}</span>}
        <span className="block text-sm text-muted-foreground">Recibe {address.recipient} · {address.phone}</span>
      </address>
    </Card>
  );
}

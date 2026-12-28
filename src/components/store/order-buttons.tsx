"use client";

import { useState, useTransition } from "react";
import { cancel, confirmOrder, simulatePayment } from "@/app/(checkout)/actions";
import { Button } from "@/components/ui/button";

function useOrderAction() {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return { error, pending, run: (action: () => Promise<{ error: string } | undefined>) => start(async () => setError((await action())?.error)) };
}

const Problem = ({ error }: { error?: string }) => error ? <p role="alert" className="text-destructive">{error}</p> : null;

export function ConfirmButton({ total }: { total?: number }) {
  const { error, pending, run } = useOrderAction();
  return <>
    <Button size="lg" className="h-12 rounded-full" disabled={pending || total === undefined} onClick={() => run(() => confirmOrder(total!))}>{pending ? "Reservando…" : "Ir a pagar"}</Button>
    <Problem error={error} />
  </>;
}

export function PaymentButtons({ orderId, simulated }: { orderId: string; simulated: boolean }) {
  const { error, pending, run } = useOrderAction();
  return <>
    {simulated ? <>
      <p className="rounded-lg bg-muted p-3 text-sm"><strong>Modo de prueba:</strong> no se cobra dinero. Elige cómo responde la pasarela.</p>
      <Button size="lg" className="h-12 rounded-full" disabled={pending} onClick={() => run(() => simulatePayment(orderId, true))}>Simular pago aprobado</Button>
      <Button variant="outline" className="rounded-full" disabled={pending} onClick={() => run(() => simulatePayment(orderId, false))}>Simular pago rechazado</Button>
    </> : <p className="text-sm text-muted-foreground">El pago en línea todavía no está disponible.</p>}
    <Problem error={error} />
  </>;
}

export function CancelButton({ orderId }: { orderId: string }) {
  const { error, pending, run } = useOrderAction();
  return <>
    <Button variant="link" className="text-destructive" disabled={pending} onClick={() => run(() => cancel(orderId))}>Cancelar pedido</Button>
    <Problem error={error} />
  </>;
}

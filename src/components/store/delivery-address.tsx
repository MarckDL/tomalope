"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Address } from "@/modules/shipping/address";
import { AddressForm } from "./address-form";

/** Muestra la dirección guardada y abre el formulario solo para crearla o cambiarla. */
export function DeliveryAddress({ address, name }: { address?: Address; name: string }) {
  const [editing, setEditing] = useState(false);
  if (!address || editing) return <AddressForm address={address} name={name} onSaved={() => setEditing(false)} />;
  return (
    <div className="flex flex-wrap items-start gap-3">
      <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-link" />
      <address className="min-w-0 flex-1 basis-48 not-italic wrap-anywhere">
        <span className="block font-semibold">{address.line}</span>
        <span className="block text-muted-foreground">{address.district}, {address.province}, {address.department}</span>
        <span className="block text-sm text-muted-foreground">Recibe {address.recipient} · {address.phone}</span>
      </address>
      <Button variant="outline" className="rounded-full" onClick={() => setEditing(true)}>Cambiar<span className="sr-only"> dirección</span></Button>
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { reset: () => void }) {
  return <section className="shell py-12"><h1 className="mb-4">Panel temporalmente no disponible</h1><Button onClick={reset}>Intenta de nuevo</Button></section>;
}

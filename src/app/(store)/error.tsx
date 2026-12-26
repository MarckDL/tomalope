"use client";

import { Button } from "@/components/ui/button";

export default function CatalogError({ reset }: { reset: () => void }) {
  return <section><h1 className="mb-4">Catálogo temporalmente no disponible</h1><Button onClick={reset}>Intenta de nuevo</Button></section>;
}

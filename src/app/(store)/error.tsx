"use client";

export default function CatalogError({ reset }: { reset: () => void }) {
  return <section><h1>Catálogo temporalmente no disponible</h1><button className="action-button" onClick={reset}>Intenta de nuevo</button></section>;
}

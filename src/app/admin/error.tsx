"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return <section className="shell page-content"><h1>Panel temporalmente no disponible</h1><button className="action-button" onClick={reset}>Intenta de nuevo</button></section>;
}

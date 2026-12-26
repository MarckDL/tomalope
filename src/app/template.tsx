import type { ReactNode } from "react";

// Entrada suave al cambiar de página; solo mueve, sin atenuar el texto.
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-in duration-300 slide-in-from-bottom-2">{children}</div>;
}

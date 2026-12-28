import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

// Como en las tiendas grandes, la compra no muestra buscador ni menú: solo el camino para terminar.
export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="fixed top-2 left-3 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0">Ir al contenido</a>
      <header className="border-b-4 border-primary bg-black text-white [--foreground:#fff] [--link:#fff] [--muted:#262626] [--ring:#ffb200]">
        <div className="shell flex min-h-16 items-center justify-between gap-4 py-2.5">
          <Link className="inline-flex min-h-11 items-center rounded-md" href="/"><Image src="/images/logo.svg" alt="Tómalo.pe, inicio" width={150} height={38} className="h-8 w-auto md:h-9" priority /></Link>
          <ThemeToggle />
        </div>
      </header>
      <main id="contenido" className="shell grow py-6 pb-12 md:py-8" tabIndex={-1}>{children}</main>
      <footer className="bg-black px-4 py-6 text-center text-sm text-neutral-300">© {new Date().getFullYear()} Tómalo.pe. Todos los derechos reservados.</footer>
    </div>
  );
}

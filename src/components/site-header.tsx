import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader({ label = "Principal", children }: { label?: string; children?: ReactNode }) {
  return (
    <>
      <a href="#contenido" className="fixed top-2 left-3 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0">Ir al contenido</a>
      {/* El logo es blanco sobre negro: la cabecera es negra en los dos temas. */}
      <header className="border-b-4 border-primary bg-black text-white [--foreground:#fff] [--link:#fff] [--muted-foreground:#b8b8b8] [--muted:#262626] [--ring:#ffb200]">
        <nav className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-2 py-2" aria-label={label}>
          <Link className="inline-flex min-h-11 items-center rounded-md" href="/"><Image src="/images/logo.png" alt="Tómalo.pe, inicio" width={515} height={200} className="h-10 w-auto md:h-12" priority /></Link>
          <div className="flex flex-wrap items-center gap-3 md:gap-4 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
            {children}
            <ThemeToggle />
          </div>
        </nav>
      </header>
    </>
  );
}

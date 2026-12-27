import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader({ label = "Principal", menu, search, children }: { label?: string; menu?: ReactNode; search?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <a href="#contenido" className="fixed top-2 left-3 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0">Ir al contenido</a>
      {/* El logo es blanco sobre negro: la cabecera es negra en los dos temas. */}
      <header className="border-b-4 border-primary bg-black text-white [--foreground:#fff] [--link:#fff] [--muted-foreground:#b8b8b8] [--muted:#262626] [--ring:#ffb200]">
        <div className="shell flex min-h-16 flex-wrap items-center gap-x-1 py-2.5 md:gap-x-6">
          <Link className="inline-flex min-h-11 items-center rounded-md" href="/"><Image src="/images/logo.svg" alt="Tómalo.pe, inicio" width={150} height={38} className="h-7 w-auto min-[360px]:h-8 md:h-9" priority /></Link>
          {menu}
          {search && <div className="order-last w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">{search}</div>}
          <nav className="ml-auto flex items-center gap-1 md:gap-6 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:font-semibold" aria-label={label}>
            {children}
            <ThemeToggle />
          </nav>
        </div>
      </header>
    </>
  );
}

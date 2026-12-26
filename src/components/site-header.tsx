import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader({ label = "Principal", children }: { label?: string; children?: ReactNode }) {
  return (
    <>
      <a href="#contenido" className="fixed top-2 left-3 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:translate-y-0">Ir al contenido</a>
      <header className="border-b bg-card">
        <nav className="shell flex min-h-16 flex-wrap items-center justify-between gap-2" aria-label={label}>
          <Link className="inline-flex min-h-11 items-center text-2xl font-extrabold tracking-tight no-underline" href="/">Tomalope<span aria-hidden="true">.</span></Link>
          <div className="flex flex-wrap items-center gap-4 [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center">
            {children}
            <ThemeToggle />
          </div>
        </nav>
      </header>
    </>
  );
}

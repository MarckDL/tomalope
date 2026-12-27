import Link from "next/link";
import type { ReactNode } from "react";
import { Camera, CupSoda, Headphones } from "lucide-react";

const tabs = [{ href: "/ingresar", label: "Ingresar" }, { href: "/registro", label: "Crear cuenta" }] as const;

// La bolsa se llena con CSS (ver globals.css): cada campo válido con data-step saca un objeto.
export function AuthShell({ active, title, children }: { active: (typeof tabs)[number]["href"]; title: string; children: ReactNode }) {
  return (
    <div className="auth mx-auto grid max-w-4xl overflow-hidden rounded-3xl border bg-card shadow-xl shadow-black/5 md:grid-cols-[1fr_1.1fr]">
      <aside className="flex items-center justify-between gap-4 bg-black px-6 py-5 text-white md:flex-col md:justify-center md:gap-8 md:p-10 dark:border-b md:dark:border-r md:dark:border-b-0">
        <p className="text-2xl leading-tight font-bold tracking-tight md:order-last md:text-center md:text-4xl">¿Te gustó?<br /><span className="text-primary">Tómalo.</span></p>
        <div aria-hidden="true" className="auth-stage relative h-28 w-24 shrink-0 md:h-64 md:w-56">
          <div className="absolute inset-x-0 top-0 flex items-end justify-center gap-1 md:gap-2">
            <span className="auth-item -rotate-12"><Headphones /></span>
            <span className="auth-item -translate-y-2"><Camera /></span>
            <span className="auth-item rotate-12"><CupSoda /></span>
          </div>
          <svg viewBox="0 0 200 200" className="auth-bag absolute inset-x-0 bottom-0 w-full text-primary" fill="none">
            <path d="M68 70V48a32 32 0 0 1 64 0v22" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
            <path d="M36 62h128l14 132H22Z" fill="currentColor" />
            <circle cx="68" cy="84" r="6" fill="#000" />
            <circle cx="132" cy="84" r="6" fill="#000" />
            <text x="100" y="150" textAnchor="middle" fontSize="52" fontWeight="800" fill="#fff">pe</text>
          </svg>
        </div>
      </aside>
      <div className="grid content-start gap-5 p-6 md:p-10">
        <nav aria-label="Acceso" className="relative grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
          {/* Entra desde la pestaña anterior para que se vea el cambio. */}
          <span aria-hidden="true" className={`absolute inset-y-1 w-[calc(50%-0.375rem)] animate-in rounded-full bg-primary duration-300 ease-out ${active === "/ingresar" ? "left-1 slide-in-from-right-full" : "right-1 slide-in-from-left-full"}`} />
          {tabs.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={href === active ? "page" : undefined}
              className="relative grid min-h-11 place-items-center rounded-full text-sm font-semibold text-foreground no-underline transition-colors hover:bg-card aria-[current=page]:text-primary-foreground aria-[current=page]:hover:bg-transparent">{label}</Link>
          ))}
        </nav>
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}

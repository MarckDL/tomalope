import Link from "next/link";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { getSessionCookie } from "better-auth/cookies";
import { Search, ShoppingCart, User } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { CartToastProvider } from "@/components/store/cart-toast";
import { CategoryMenu } from "@/components/store/category-menu";
import { UserMenu } from "@/components/store/user-menu";
import { cartCount } from "@/modules/cart/cart";
import { catalogChoices } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";
import { getOwnerAuth } from "@/server/owner-auth";

// Sin cookie no hay nada que consultar.
async function readSession() {
  const request = await headers();
  if (!getSessionCookie(request)) return null;
  return getOwnerAuth().api.getSession({ headers: request }).catch(() => null);
}

export default async function StoreLayout({ children }: { children: ReactNode }) {
  // Si la sesión no se puede leer, la tienda sigue y ofrece ingresar.
  const session = await readSession();
  const items = session ? await cartCount(getDatabase(), session.user.id).catch(() => 0) : 0;
  // Sin categorías la cabecera sigue sirviendo; la página muestra su propio error.
  const { categories } = await catalogChoices(getDatabase()).catch(() => ({ categories: [] }));
  const search = (
    <form action="/catalogo" role="search" aria-label="Buscar en la tienda" className="flex overflow-hidden rounded-lg bg-white focus-within:ring-2 focus-within:ring-primary">
      <input name="q" type="search" maxLength={100} aria-label="Buscar productos" placeholder="Buscar productos…" className="h-11 w-full min-w-0 bg-transparent px-3 text-black outline-none placeholder:text-neutral-500" />
      <button type="submit" aria-label="Buscar en la tienda" className="grid w-12 shrink-0 place-items-center bg-primary text-primary-foreground"><Search aria-hidden="true" className="size-5" /></button>
    </form>
  );
  return (
    <CartToastProvider>
    <div className="flex min-h-dvh flex-col">
      <SiteHeader menu={<CategoryMenu categories={categories} />} search={search}>
        <Link href="/catalogo" className="max-md:!hidden">Catálogo</Link>
        <Link href="/carrito" className="relative min-w-10 justify-center md:min-w-11" aria-label={`Carrito: ${items} ${items === 1 ? "unidad" : "unidades"}`}>
          <ShoppingCart aria-hidden="true" className="size-6" />
          {items > 0 && <span aria-hidden="true" className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">{items > 99 ? "99+" : items}</span>}
        </Link>
        {session ? <UserMenu name={session.user.name} email={session.user.email} /> : <Link href="/ingresar" className="min-w-11 justify-center"><User aria-hidden="true" className="size-6 md:hidden" /><span className="max-md:sr-only">Ingresar</span></Link>}
      </SiteHeader>
      <main id="contenido" className="shell grow py-6 pb-12 has-[>.full-bleed]:w-full has-[>.full-bleed]:pt-0 md:pt-10" tabIndex={-1}>{children}</main>
      <footer className="bg-black px-4 py-10 text-center text-sm text-neutral-300">© {new Date().getFullYear()} Tómalo.pe. Todos los derechos reservados.</footer>
    </div>
    </CartToastProvider>
  );
}

import Link from "next/link";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { getSessionCookie } from "better-auth/cookies";
import { Search } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { CategoryMenu } from "@/components/store/category-menu";
import { catalogChoices } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  // Solo decide qué enlace mostrar; la sesión se valida en /cuenta.
  const signedIn = getSessionCookie(new Headers({ cookie: (await cookies()).toString() })) !== null;
  // Sin categorías la cabecera sigue sirviendo; la página muestra su propio error.
  const { categories } = await catalogChoices(getDatabase()).catch(() => ({ categories: [] }));
  const search = (
    <form action="/catalogo" role="search" aria-label="Buscar en la tienda" className="flex overflow-hidden rounded-lg bg-white focus-within:ring-2 focus-within:ring-primary">
      <input name="q" type="search" maxLength={100} aria-label="Buscar productos" placeholder="Buscar productos…" className="h-11 w-full min-w-0 bg-transparent px-3 text-black outline-none placeholder:text-neutral-500" />
      <button type="submit" aria-label="Buscar en la tienda" className="grid w-12 shrink-0 place-items-center bg-primary text-primary-foreground"><Search aria-hidden="true" className="size-5" /></button>
    </form>
  );
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader menu={<CategoryMenu categories={categories} />} search={search}>
        <Link href="/catalogo" className="max-md:!hidden">Catálogo</Link>
        {signedIn ? <Link href="/cuenta">Mi cuenta</Link> : <Link href="/ingresar">Ingresar</Link>}
      </SiteHeader>
      <main id="contenido" className="shell grow py-6 pb-12 has-[>.full-bleed]:w-full has-[>.full-bleed]:pt-0 md:pt-10" tabIndex={-1}>{children}</main>
      <footer className="bg-black px-4 py-10 text-center text-sm text-neutral-300">© {new Date().getFullYear()} Tómalo.pe. Todos los derechos reservados.</footer>
    </div>
  );
}

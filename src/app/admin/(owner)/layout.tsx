import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { catalogOwner } from "@/server/owner-auth";
import { OwnerSignOut } from "../owner-sign-out";

export const dynamic = "force-dynamic";

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const actor = await catalogOwner(await headers());
  if (actor.status === 401) redirect("/admin/acceso");
  if (actor.status === 403) return <main className="shell page-content"><h1>Acceso restringido</h1><p>El panel requiere rol de propietario y segundo factor.</p><OwnerSignOut /></main>;
  return <>
    <a className="skip-link" href="#contenido">Ir al contenido</a>
    <header className="site-header"><nav className="shell header-inner" aria-label="Administración">
      <Link href="/admin/catalogo">Gestionar catálogo</Link><Link href="/">Ver tienda</Link><OwnerSignOut />
    </nav></header>
    <main className="shell page-content" id="contenido" tabIndex={-1}>{children}</main>
  </>;
}

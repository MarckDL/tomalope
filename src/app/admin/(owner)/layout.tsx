import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { catalogOwner } from "@/server/owner-auth";
import { SignOutButton } from "@/components/sign-out-button";

export const dynamic = "force-dynamic";

export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const actor = await catalogOwner(await headers());
  if (actor.status === 401) redirect("/admin/acceso");
  if (actor.status === 403) return <main className="shell py-12"><h1>Acceso restringido</h1><p className="my-3">El panel requiere rol de propietario y segundo factor.</p><SignOutButton /></main>;
  return <>
    <SiteHeader label="Administración">
      <Link href="/admin/catalogo">Gestionar catálogo</Link><Link href="/">Ver tienda</Link><SignOutButton />
    </SiteHeader>
    <main className="shell py-6 pb-12 md:pt-12" id="contenido" tabIndex={-1}>{children}</main>
  </>;
}

import Link from "next/link";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { getSessionCookie } from "better-auth/cookies";
import { SiteHeader } from "@/components/site-header";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  // Solo decide qué enlace mostrar; la sesión se valida en /cuenta.
  const signedIn = getSessionCookie(new Headers({ cookie: (await cookies()).toString() })) !== null;
  return (
    <>
      <SiteHeader>
        <Link href="/">Catálogo</Link>
        {signedIn ? <Link href="/cuenta">Mi cuenta</Link> : <Link href="/ingresar">Ingresar</Link>}
      </SiteHeader>
      <main id="contenido" className="shell py-6 pb-12 md:pt-12" tabIndex={-1}>{children}</main>
    </>
  );
}

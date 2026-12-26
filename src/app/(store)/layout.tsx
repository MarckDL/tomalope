import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader><Link href="/">Catálogo</Link></SiteHeader>
      <main id="contenido" className="shell py-6 pb-12 md:pt-12" tabIndex={-1}>{children}</main>
    </>
  );
}

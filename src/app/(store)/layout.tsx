import Link from "next/link";
import type { ReactNode } from "react";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#contenido" className="skip-link">Ir al contenido</a>
      <header className="site-header">
        <div className="shell header-inner">
          <Link className="wordmark" href="/">Tomalope<span aria-hidden="true">.</span></Link>
          <Link href="/">Catálogo</Link>
        </div>
      </header>
      <main id="contenido" className="shell page-content" tabIndex={-1}>{children}</main>
    </>
  );
}

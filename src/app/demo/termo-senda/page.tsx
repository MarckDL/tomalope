import type { Metadata } from "next";
import { ProductDetails } from "@/components/store/product-details";
import { getDemoProduct } from "@/modules/catalog/application/get-demo-product";

export const metadata: Metadata = { title: "Termo Senda" };

export default function DemoProductPage() {
  const product = getDemoProduct();

  return (
    <>
      <a href="#contenido" className="skip-link">Ir al contenido</a>
      <header className="site-header">
        <div className="shell header-inner">
          <span className="wordmark">Tomalope<span aria-hidden="true">.</span></span>
          <span className="header-label">Demo de tienda</span>
        </div>
      </header>
      <main className="shell page-content" id="contenido" tabIndex={-1}>
        <ProductDetails demo product={{ ...product, variants: product.variants.map((item) => ({ ...item, label: item.capacity })) }} />
      </main>
    </>
  );
}

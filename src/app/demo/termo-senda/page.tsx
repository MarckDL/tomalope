import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { ProductDetails } from "@/components/store/product-details";
import { getDemoProduct } from "@/modules/catalog/application/get-demo-product";

export const metadata: Metadata = { title: "Termo Senda" };

export default function DemoProductPage() {
  const product = getDemoProduct();

  return (
    <>
      <SiteHeader><span className="text-sm text-muted-foreground">Demo de tienda</span></SiteHeader>
      <main className="shell py-6 pb-12 md:pt-12" id="contenido" tabIndex={-1}>
        <ProductDetails demo product={{ ...product, variants: product.variants.map((item) => ({ ...item, label: item.capacity })) }} />
      </main>
    </>
  );
}

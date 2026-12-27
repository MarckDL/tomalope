import { cache } from "react";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/store/product-details";
import { publicProduct } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export const dynamic = "force-dynamic";
const find = cache((slug: string) =>
  slug.length <= 100 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? publicProduct(getDatabase(), slug) : null,
);

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">) {
  const product = await find((await params).slug);
  return product ? { title: product.name, description: product.description } : { title: "Producto no encontrado" };
}

export default async function Detail({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await find(slug);
  if (!product) notFound();
  return <ProductDetails key={slug} slug={slug} product={product} />;
}

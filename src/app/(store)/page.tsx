import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/store/product-card";
import { filters } from "@/modules/catalog/application/input";
import { catalogChoices, listCatalog } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export const dynamic = "force-dynamic";

const tiles = [
  { label: "Joyería", slug: "joyeria", image: "/images/portada/joyeria.webp" },
  { label: "Mundo moda", slug: "moda", image: "/images/portada/moda.webp" },
  { label: "Salud y belleza", slug: "salud-y-belleza", image: "/images/portada/belleza.webp" },
];

export default async function Home() {
  const db = getDatabase();
  const [{ products }, { categories }] = await Promise.all([listCatalog(db, filters({})), catalogChoices(db)]);
  return (
    <div className="full-bleed">
      <h1 className="sr-only">Tómalo.pe</h1>
      <Link href="/catalogo" className="group relative block h-55 overflow-hidden bg-muted md:h-[40vh] md:max-h-[450px] md:min-h-75">
        <Image src="/images/portada/banner.webp" alt="Ver la nueva colección" fill priority sizes="100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
      </Link>
      <ul className="shell my-8 grid gap-4 md:my-12 md:grid-cols-3 md:gap-6">
        {tiles.map(({ label, slug, image }) => (
          <li key={slug}>
            {/* Una categoría que aún no existe lleva al catálogo completo, no a una lista vacía. */}
            <Link href={categories.some((category) => category.slug === slug) ? `/catalogo?categoria=${slug}` : "/catalogo"} className="group relative grid h-60 place-items-center overflow-hidden text-white no-underline">
              <Image src={image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-black/40 transition-colors group-hover:bg-black/30" />
              <span className="relative border-b-4 border-transparent pb-1 text-center text-3xl font-bold tracking-widest uppercase drop-shadow-lg transition-colors group-hover:border-primary">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {products.length > 0 && <section className="shell" aria-labelledby="novedades">
        <h2 id="novedades" className="mb-6 text-center tracking-widest uppercase">Novedades</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6 xl:grid-cols-5">
          {products.slice(0, 10).map((product) => <li key={product.id}><ProductCard product={product} priority={false} /></li>)}
        </ul>
      </section>}
    </div>
  );
}

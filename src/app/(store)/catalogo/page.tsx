import Link from "next/link";
import { CatalogFilterPanel, CatalogSort } from "@/components/store/catalog-filters";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { catalogHref, filters } from "@/modules/catalog/application/input";
import { catalogChoices, listCatalog } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export const dynamic = "force-dynamic";

export default async function Catalog({ searchParams }: PageProps<"/catalogo">) {
  const input = filters(await searchParams);
  const db = getDatabase();
  const [{ products, hasNext, total }, { categories }] = await Promise.all([listCatalog(db, input), catalogChoices(db)]);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4 lg:col-span-2">
        <div>
          <h1 className="font-black tracking-tighter uppercase">Catálogo</h1>
          {(products.length > 0 || input.page === 1) && <p className="mt-1 text-sm text-muted-foreground" role="status">{total === 1 ? "1 producto encontrado" : `${total} productos encontrados`}</p>}
        </div>
        <CatalogSort value={input.sort} />
      </div>
      <CatalogFilterPanel q={input.q} max={input.maxText} category={input.category} categories={categories} filtered={catalogHref(input, 1) !== "/catalogo"} />
      <div className="min-w-0">
      {input.error && <p className="text-destructive" role="alert">{input.error}</p>}
      {!input.error && !products.length && <p>No encontramos productos en esta página. <Link href="/catalogo">Ver todo</Link></p>}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
        {products.map((product, index) => <li key={product.id}><ProductCard product={product} priority={index < 2} /></li>)}
      </ul>
      {(input.page > 1 || hasNext) && <nav className="my-6 flex flex-wrap items-center gap-4" aria-label="Paginación">
        {input.page > 1 && <Button asChild variant="outline"><Link href={catalogHref(input, input.page - 1)}>Anterior</Link></Button>}
        <span aria-current="page">Página {input.page}</span>
        {hasNext && <Button asChild variant="outline"><Link href={catalogHref(input, input.page + 1)}>Siguiente</Link></Button>}
      </nav>}
      </div>
    </div>
  );
}

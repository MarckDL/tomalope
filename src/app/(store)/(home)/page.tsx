import { ChevronDown, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/store/product-card";
import { FormSelect } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { catalogHref, filters } from "@/modules/catalog/application/input";
import { catalogChoices, listCatalog } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export const dynamic = "force-dynamic";

const field = "grid min-w-0 gap-1.5";

export default async function Catalog({ searchParams }: PageProps<"/">) {
  const input = filters(await searchParams);
  const db = getDatabase();
  const href = catalogHref(input, 1);
  const extra = [input.category, input.minText, input.maxText, ...input.attributes].filter(Boolean).length;
  const [{ products, hasNext }, { categories, attributes }] = await Promise.all([listCatalog(db, input), catalogChoices(db)]);
  const priceError = { "aria-invalid": Boolean(input.error), "aria-describedby": input.error ? "price-error" : undefined };

  return (
    <>
      <h1>Catálogo</h1>
      <form key={href} action="/" className="my-6 grid gap-3 md:grid-cols-[minmax(13rem,1fr)_3fr] md:items-end" role="search" aria-label="Buscar productos">
        <Label className={field}>Buscar <Input name="q" type="search" defaultValue={input.q} maxLength={100} className="bg-card" /></Label>
        <details className="more-filters" open={extra > 0}>
          <summary className="flex list-none items-center justify-between gap-2 rounded-md border border-input bg-card px-3 font-semibold transition-colors hover:border-link [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2"><SlidersHorizontal aria-hidden="true" className="size-4" />Filtros{extra > 0 && ` (${extra})`}</span>
            <ChevronDown aria-hidden="true" className="chevron size-4 transition-transform duration-200" />
          </summary>
          <div className="grid gap-3 pt-3 pb-1 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] md:items-end md:py-0">
            <FormSelect label="Categoría" name="categoria" emptyLabel="Todas" defaultValue={input.category}
              options={categories.map(({ slug, name }) => ({ value: slug, label: name }))} />
            <Label className={field}>Precio mínimo (S/)<Input name="min" defaultValue={input.minText} inputMode="decimal" maxLength={12} className="bg-card" {...priceError} /></Label>
            <Label className={field}>Precio máximo (S/)<Input name="max" defaultValue={input.maxText} inputMode="decimal" maxLength={12} className="bg-card" {...priceError} /></Label>
            {Array.from(attributes, ([name, values]) => (
              <FormSelect key={name} label={name} name={`op.${name}`} emptyLabel="Cualquiera"
                defaultValue={input.attributes.find((item) => item.name === name)?.value}
                options={values.map((value) => ({ value, label: value }))} />
            ))}
          </div>
        </details>
        <div className="flex flex-wrap items-center gap-4 md:col-span-2">
          <Button type="submit">Aplicar filtros</Button>
          {href !== "/" && <Link className="inline-flex min-h-11 items-center" href="/">Limpiar filtros</Link>}
        </div>
      </form>
      {input.error && <p className="text-destructive" role="alert" id="price-error">{input.error}</p>}
      {!input.error && !products.length && <p role="status">No encontramos productos en esta página. <Link href="/">Ver todo</Link></p>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-4 md:grid-cols-[repeat(auto-fill,minmax(15.5rem,1fr))]">
        {products.map((product, index) => <li key={product.id}><ProductCard product={product} priority={index < 2} /></li>)}
      </ul>
      {(input.page > 1 || hasNext) && <nav className="my-6 flex flex-wrap items-center gap-4" aria-label="Paginación">
        {input.page > 1 && <Button asChild variant="outline"><Link href={catalogHref(input, input.page - 1)}>Anterior</Link></Button>}
        <span aria-current="page">Página {input.page}</span>
        {hasNext && <Button asChild variant="outline"><Link href={catalogHref(input, input.page + 1)}>Siguiente</Link></Button>}
      </nav>}
    </>
  );
}

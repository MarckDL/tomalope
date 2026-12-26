import Link from "next/link";
import { ProductPhoto } from "@/components/store/product-photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { catalogHref, filters } from "@/modules/catalog/application/input";
import { formatPrice } from "@/modules/catalog/format-price";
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
          <summary className="font-semibold">Filtros{extra > 0 && ` (${extra})`}</summary>
          <div className="grid gap-3 py-1 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] md:items-end md:py-0">
            <Label className={field}>Categoría
              <NativeSelect name="categoria" defaultValue={input.category}>
                <option value="">Todas</option>
                {categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
              </NativeSelect>
            </Label>
            <Label className={field}>Precio mínimo (S/)<Input name="min" defaultValue={input.minText} inputMode="decimal" maxLength={12} className="bg-card" {...priceError} /></Label>
            <Label className={field}>Precio máximo (S/)<Input name="max" defaultValue={input.maxText} inputMode="decimal" maxLength={12} className="bg-card" {...priceError} /></Label>
            {Array.from(attributes, ([name, values]) => (
              <Label className={`${field} capitalize`} key={name}>{name}
                <NativeSelect name={`op.${name}`} defaultValue={input.attributes.find((item) => item.name === name)?.value ?? ""}>
                  <option value="">Cualquiera</option>
                  {values.map((value) => <option key={value} value={value}>{value}</option>)}
                </NativeSelect>
              </Label>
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
        {products.map(({ id, slug, name, price, available, photo }, index) => (
          <li key={id}>
            <Card className="group h-full gap-0 py-0 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <Link href={`/producto/${slug}`} className="block h-full rounded-xl p-2 text-foreground no-underline">
                {photo && <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                  <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
                    <ProductPhoto photo={{ ...photo, src: photo.smallSrc ?? photo.src }} primary={index < 2} sizes="(min-width: 768px) 270px, 50vw" />
                  </div>
                </div>}
                <h2 className="mt-2 mb-1 text-lg leading-snug wrap-anywhere">{name}</h2>
                <p className="mb-2">Desde {formatPrice(price)}</p>
                <Badge variant="outline" className={available ? "border-primary text-primary" : "border-warning text-warning"}>{available ? "Disponible" : "Agotado"}</Badge>
              </Link>
            </Card>
          </li>
        ))}
      </ul>
      {(input.page > 1 || hasNext) && <nav className="my-6 flex flex-wrap items-center gap-4" aria-label="Paginación">
        {input.page > 1 && <Button asChild variant="outline"><Link href={catalogHref(input, input.page - 1)}>Anterior</Link></Button>}
        <span aria-current="page">Página {input.page}</span>
        {hasNext && <Button asChild variant="outline"><Link href={catalogHref(input, input.page + 1)}>Siguiente</Link></Button>}
      </nav>}
    </>
  );
}

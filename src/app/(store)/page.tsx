import Link from "next/link";
import { ProductPhoto } from "@/components/store/product-photo";
import { catalogHref, filters } from "@/modules/catalog/application/input";
import { formatPrice } from "@/modules/catalog/format-price";
import { catalogChoices, listCatalog } from "@/modules/catalog/infrastructure/read";
import { getDatabase } from "@/server/db/runtime";

export const dynamic = "force-dynamic";

export default async function Catalog({ searchParams }: PageProps<"/">) {
  const input = filters(await searchParams);
  const db = getDatabase();
  const [{ products, hasNext }, { categories, attributes }] = await Promise.all([listCatalog(db, input), catalogChoices(db)]);

  return (
    <>
      <h1>Catálogo</h1>
      <form action="/" className="catalog-filters" role="search" aria-label="Buscar productos">
        <label>Buscar <input name="q" type="search" defaultValue={input.q} maxLength={100} /></label>
        <label>Categoría
          <select name="categoria" defaultValue={input.category}>
            <option value="">Todas</option>
            {categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </label>
        <label>Precio mínimo (S/)<input name="min" defaultValue={input.minText} inputMode="decimal" maxLength={12} aria-invalid={Boolean(input.error)} aria-describedby={input.error ? "price-error" : undefined} /></label>
        <label>Precio máximo (S/)<input name="max" defaultValue={input.maxText} inputMode="decimal" maxLength={12} aria-invalid={Boolean(input.error)} aria-describedby={input.error ? "price-error" : undefined} /></label>
        {Array.from(attributes, ([name, values]) => (
          <label className="attribute-label" key={name}>{name}
            <select name={`op.${name}`} defaultValue={input.attributes.find((item) => item.name === name)?.value ?? ""}>
              <option value="">Cualquiera</option>
              {values.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        ))}
        <div className="form-actions"><button type="submit">Aplicar filtros</button><Link href="/">Limpiar filtros</Link></div>
      </form>
      {input.error && <p className="form-error" role="alert" id="price-error">{input.error}</p>}
      {!input.error && !products.length && <p role="status">No encontramos productos en esta página. <Link href="/">Ver todo</Link></p>}
      <ul className="catalog-grid">
        {products.map(({ id, slug, name, price, available, photo }) => (
          <li className="catalog-card" key={id}>
            <Link href={`/producto/${slug}`}>
              {photo && <div className="main-image"><ProductPhoto photo={photo} sizes="(min-width: 800px) 260px, (min-width: 460px) 50vw, 100vw" /></div>}
              <h2>{name}</h2>
              <p>Desde {formatPrice(price)}</p>
              <p className={available ? "availability" : "availability unavailable"}>{available ? "Disponible" : "Agotado"}</p>
            </Link>
          </li>
        ))}
      </ul>
      {(input.page > 1 || hasNext) && <nav className="form-actions pagination" aria-label="Paginación">
        {input.page > 1 && <Link href={catalogHref(input, input.page - 1)}>Anterior</Link>}
        <span aria-current="page">Página {input.page}</span>
        {hasNext && <Link href={catalogHref(input, input.page + 1)}>Siguiente</Link>}
      </nav>}
    </>
  );
}

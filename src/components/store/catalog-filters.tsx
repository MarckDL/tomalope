"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { FormSelect } from "@/components/form-select";
import { Input } from "@/components/ui/input";

// El tope del deslizador significa "sin límite", para no esconder productos más caros.
const PRICE_TOP = 1000;

/** Cambia un filtro en la URL y vuelve a la primera página; el servidor filtra. */
function useFilter() {
  const router = useRouter();
  const params = useSearchParams();
  return (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    next.delete("pagina");
    router.replace(next.size ? `/catalogo?${next}` : "/catalogo", { scroll: false });
  };
}

export function CatalogSort({ value }: { value: string }) {
  const setFilter = useFilter();
  return (
    <div className="w-60 max-w-full">
      <FormSelect key={value} label="Ordenar" name="orden" emptyLabel="Lo más nuevo" defaultValue={value} onChange={(next) => setFilter("orden", next)}
        options={[{ value: "precio-asc", label: "Precio: menor a mayor" }, { value: "precio-desc", label: "Precio: mayor a menor" }]} />
    </div>
  );
}

export function CatalogFilterPanel({ q, max, category, categories, filtered }: {
  q: string; max: string; category: string; categories: { slug: string; name: string }[]; filtered: boolean;
}) {
  const setFilter = useFilter();
  const params = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const limit = max ? Math.min(Number(max.replace(",", ".")) || 0, PRICE_TOP) : PRICE_TOP;
  const [price, setPrice] = useState(limit);
  const [seen, setSeen] = useState(limit);
  if (seen !== limit) {
    setSeen(limit);
    setPrice(limit);
  }
  // Si la URL cambia desde fuera (cabecera, limpiar), el campo la sigue sin pisar lo que se está escribiendo.
  useEffect(() => {
    if (search.current && document.activeElement !== search.current) search.current.value = q;
  }, [q]);
  useEffect(() => () => clearTimeout(timer.current), [params]);

  const heading = "mb-3 text-xs font-bold tracking-widest uppercase";
  const commitPrice = () => { if (price !== limit) setFilter("max", price >= PRICE_TOP ? "" : String(price)); };
  const categoryHref = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug) next.set("categoria", slug);
    else next.delete("categoria");
    next.delete("pagina");
    return next.size ? `/catalogo?${next}` : "/catalogo";
  };

  return (
    <aside className="grid h-fit min-w-0 gap-8 lg:sticky lg:top-6">
      <form role="search" aria-label="Filtrar productos" className="rounded-lg bg-muted p-4" onSubmit={(event) => {
        event.preventDefault();
        setFilter("q", search.current?.value.trim() ?? "");
      }}>
        <h2 className={`${heading} flex items-center gap-2`}><SlidersHorizontal aria-hidden="true" className="size-3.5" />Filtros</h2>
        <Input ref={search} type="search" defaultValue={q} maxLength={100} aria-label="Buscar por nombre" placeholder="Buscar por nombre…" className="bg-card"
          onChange={(event) => {
            const value = event.target.value.trim();
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setFilter("q", value), 300);
          }} />
      </form>
      <nav aria-labelledby="categorias">
        <h2 id="categorias" className={heading}>Categorías</h2>
        <ul className="flex flex-wrap gap-2 lg:grid lg:gap-1">
          {[{ slug: "", name: "Todas" }, ...categories].map(({ slug, name }) => (
            <li key={slug}><Link href={categoryHref(slug)} scroll={false} aria-current={category === slug ? "true" : undefined}
              className="flex min-h-11 items-center rounded px-2 text-sm text-muted-foreground no-underline hover:bg-muted aria-[current]:bg-muted aria-[current]:font-bold aria-[current]:text-foreground max-lg:border lg:min-h-8">{name}</Link></li>
          ))}
        </ul>
      </nav>
      <label className="grid gap-1">
        <span className={heading}>Precio máximo: {price >= PRICE_TOP ? "sin límite" : `S/ ${price}`}</span>
        <input type="range" min={0} max={PRICE_TOP} step={10} value={price} className="h-6 w-full cursor-pointer accent-foreground"
          onChange={(event) => setPrice(Number(event.target.value))} onPointerUp={commitPrice} onKeyUp={commitPrice} />
      </label>
      {filtered && <Link href="/catalogo" className="grid min-h-11 place-items-center border border-foreground text-xs font-bold tracking-widest text-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background">Limpiar filtros</Link>}
    </aside>
  );
}

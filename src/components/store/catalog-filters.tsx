"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { FormSelect } from "@/components/form-select";
import { Input } from "@/components/ui/input";

// El tope del deslizador significa "sin límite", para no esconder productos más caros.
const PRICE_TOP = 1000;

// Lo último pedido: la URL tarda en alcanzarlo y un segundo filtro no debe deshacer el primero.
let pending: string | null = null;

function withFilter(name: string, value: string, search = pending ?? window.location.search) {
  const next = new URLSearchParams(search);
  if (value) next.set(name, value);
  else next.delete(name);
  next.delete("pagina");
  return next;
}

const toHref = (params: URLSearchParams) => params.size ? `/catalogo?${params}` : "/catalogo";

/** Cambia filtros en la URL y vuelve a la primera página; el servidor filtra. */
function useFilter() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    // Cualquier URL nueva manda, venga de un filtro o de un enlace de fuera.
    pending = null;
  }, [params]);
  useEffect(() => () => { pending = null; }, []);
  return (next: URLSearchParams) => {
    // Sin cambios no llegará una URL nueva que limpie lo pendiente.
    if (next.toString() === (pending ?? params.toString())) return;
    pending = next.toString();
    router.replace(toHref(next), { scroll: false });
  };
}

export function CatalogSort({ value }: { value: string }) {
  const go = useFilter();
  return (
    <div className="w-60 max-w-full">
      <FormSelect label="Ordenar" name="orden" emptyLabel="Lo más nuevo" defaultValue={value} onChange={(next) => go(withFilter("orden", next))}
        options={[{ value: "precio-asc", label: "Precio: menor a mayor" }, { value: "precio-desc", label: "Precio: mayor a menor" }]} />
    </div>
  );
}

export function CatalogFilterPanel({ q, max, category, categories, filtered }: {
  q: string; max: string; category: string; categories: { slug: string; name: string }[]; filtered: boolean;
}) {
  const go = useFilter();
  const params = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const amount = Number(max.replace(",", "."));
  const limit = max && amount >= 0 ? Math.min(amount, PRICE_TOP) : PRICE_TOP;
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
  useEffect(() => () => clearTimeout(timer.current), []);

  const heading = "mb-3 text-xs font-bold tracking-widest uppercase";
  // Todo cambio lleva también lo que hay escrito, aunque la espera del buscador no haya terminado.
  const apply = (name?: string, value = "") => {
    clearTimeout(timer.current);
    const next = withFilter("q", search.current?.value.trim() ?? "");
    go(name ? withFilter(name, value, next.toString()) : next);
  };
  const commitPrice = () => { if (price !== limit) apply("max", price >= PRICE_TOP ? "" : String(price)); };
  const categoryHref = (slug: string) => toHref(withFilter("categoria", slug, params.toString()));

  return (
    <aside className="grid h-fit min-w-0 gap-8 lg:sticky lg:top-6">
      <form role="search" aria-label="Filtrar productos" className="rounded-lg bg-muted p-4" onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}>
        <h2 className={`${heading} flex items-center gap-2`}><SlidersHorizontal aria-hidden="true" className="size-3.5" />Filtros</h2>
        <Input ref={search} type="search" defaultValue={q} maxLength={100} aria-label="Buscar por nombre" placeholder="Buscar por nombre…" className="bg-card"
          onChange={() => {
            clearTimeout(timer.current);
            timer.current = setTimeout(apply, 300);
          }} />
      </form>
      <nav aria-labelledby="categorias">
        <h2 id="categorias" className={heading}>Categorías</h2>
        <ul className="flex flex-wrap gap-2 lg:grid lg:gap-1">
          {[{ slug: "", name: "Todas" }, ...categories].map(({ slug, name }) => (
            <li key={slug}><Link href={categoryHref(slug)} scroll={false} onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              apply("categoria", slug);
            }} aria-current={category === slug ? "true" : undefined}
              className="flex min-h-11 items-center rounded px-2 text-sm text-muted-foreground no-underline hover:bg-muted aria-[current]:bg-muted aria-[current]:font-bold aria-[current]:text-foreground max-lg:border lg:min-h-8">{name}</Link></li>
          ))}
        </ul>
      </nav>
      <label className="grid gap-1">
        <span className={heading}>Precio máximo: {price >= PRICE_TOP ? "sin límite" : `S/ ${price}`}</span>
        <input type="range" min={0} max={PRICE_TOP} step={10} value={price} className="h-6 w-full cursor-pointer accent-foreground"
          onChange={(event) => setPrice(Number(event.target.value))} onPointerUp={commitPrice} onKeyUp={commitPrice} onBlur={commitPrice}
          aria-valuetext={price >= PRICE_TOP ? "sin límite" : `S/ ${price}`} />
      </label>
      {filtered && <Link href="/catalogo" onClick={() => {
        clearTimeout(timer.current);
        pending = null;
        if (search.current) search.current.value = "";
      }} className="grid min-h-11 place-items-center border border-foreground text-xs font-bold tracking-widest text-foreground uppercase no-underline transition-colors hover:bg-foreground hover:text-background">Limpiar filtros</Link>}
    </aside>
  );
}

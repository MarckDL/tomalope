export class CatalogError extends Error {}
export const PAGE_SIZE = 12;

export function requiredText(value: unknown, label: string, max: number) {
  if (typeof value !== "string" || value.includes("\0") || !value.trim() || value.trim().length > max) {
    throw new CatalogError(`${label}: usa entre 1 y ${max} caracteres válidos.`);
  }
  return value.trim();
}

export function slugify(name: string) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 100).replace(/^-+|-+$/g, "");
}

export function slug(value: unknown) {
  const result = requiredText(value, "Slug", 100).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(result)) throw new CatalogError("Usa letras, números y guiones en el slug.");
  return result;
}

export function identifier(value: unknown) {
  if (typeof value !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new CatalogError("El identificador no es válido.");
  }
  return value.toLowerCase();
}

export function sku(value: unknown) {
  const result = requiredText(value, "SKU", 60).toUpperCase();
  if (!/^[A-Z0-9]+(?:[-_.][A-Z0-9]+)*$/.test(result)) throw new CatalogError("El SKU contiene caracteres no permitidos.");
  return result;
}

export function money(value: unknown, allowZero = false) {
  if (typeof value !== "string" || !/^\d{1,9}(?:[.,]\d{1,2})?$/.test(value.trim())) {
    throw new CatalogError("Ingresa un precio en soles con hasta dos decimales.");
  }
  const [whole, fraction = ""] = value.trim().split(/[.,]/);
  const cents = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, "0"));
  if (!allowZero && cents === 0n) throw new CatalogError("El precio debe ser mayor a cero.");
  return cents;
}

export function quantity(value: unknown) {
  if (typeof value !== "string" || !/^\d{1,7}$/.test(value)) throw new CatalogError("Usa un entero entre 0 y 9 999 999.");
  return Number(value);
}

export function options(input: unknown) {
  if (input === null || input === "") return [];
  if (typeof input !== "string" || input.length > 420) throw new CatalogError("Las opciones no son válidas.");
  const lines = input.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length > 5) throw new CatalogError("Usa hasta cinco opciones.");
  const normalize = (value: string) => requiredText(value.normalize("NFKC"), "Opción", 40).replace(/\s+/g, " ").toLowerCase();
  const entries = lines.map((line) => {
    const parts = line.split(":");
    if (parts.length !== 2) throw new CatalogError("Usa una opción por línea con el formato nombre: valor.");
    return { name: normalize(parts[0]), value: normalize(parts[1]) };
  }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  if (new Set(entries.map(({ name }) => name)).size !== entries.length) throw new CatalogError("Cada nombre de opción debe ser único.");
  return entries;
}

type Params = Record<string, string | string[] | undefined>;

export function filters(params: Params) {
  const first = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] ?? "" : value ?? "").replaceAll("\0", "");
  };
  const q = first("q").trim().slice(0, 100);
  const category = first("categoria");
  const minText = first("min").slice(0, 16);
  const maxText = first("max").slice(0, 16);
  const rawSort = first("orden");
  const sort: "" | "precio-asc" | "precio-desc" = rawSort === "precio-asc" || rawSort === "precio-desc" ? rawSort : "";
  const rawPage = first("pagina");
  const page = /^\d{1,4}$/.test(rawPage) ? Math.max(1, Math.min(1000, Number(rawPage))) : 1;
  const attributes = Object.keys(params).filter((key) => key.startsWith("op.") && !key.includes("\0"))
    .map((key) => ({ name: key.slice(3), value: first(key) }))
    .filter(({ name, value }) => name.length > 0 && name.length <= 40 && value.length > 0 && value.length <= 40).slice(0, 20);
  let min: bigint | undefined;
  let max: bigint | undefined;
  let error: string | undefined;
  try {
    if (minText) min = money(minText, true);
    if (maxText) max = money(maxText, true);
    if (min !== undefined && max !== undefined && min > max) throw new CatalogError("El mínimo supera al máximo.");
  } catch (cause) {
    if (!(cause instanceof CatalogError)) throw cause;
    error = cause.message;
  }
  return { q, category: /^[a-z0-9-]{1,100}$/.test(category) ? category : "", minText, maxText, min, max, attributes, sort, page, error };
}

export type CatalogFilters = ReturnType<typeof filters>;

export function catalogHref(input: CatalogFilters, page: number) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries({ q: input.q, categoria: input.category, min: input.minText, max: input.maxText, orden: input.sort })) {
    if (value) params.set(name, value);
  }
  for (const { name, value } of input.attributes) params.set(`op.${name}`, value);
  if (page > 1) params.set("pagina", String(page));
  return params.size ? `/catalogo?${params}` : "/catalogo";
}

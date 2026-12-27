// Solo páginas de la tienda: un valor de la URL nunca puede sacar al usuario a otro sitio.
export function returnPath(value: unknown) {
  return typeof value === "string" && /^\/(producto\/[a-z0-9-]{1,100}|catalogo|carrito)$/.test(value) ? value : undefined;
}

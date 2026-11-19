const solFormatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});

export function formatPrice(priceInCents: number) {
  return solFormatter.format(priceInCents / 100);
}

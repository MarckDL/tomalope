export const demoProductPath = "/producto/termo-senda";

export function getDemoProduct() {
  return {
    name: "Termo Senda",
    category: "Aire libre",
    description: "Acero inoxidable de doble pared, acabado mate y tapa de rosca. Llévalo al escritorio, al gimnasio o de paseo.",
    images: [
      { src: "/images/termo-senda.webp", alt: "Termo verde salvia visto de frente", label: "Vista completa" },
      { src: "/images/termo-senda-detalle.webp", alt: "Detalle de la tapa y la banda de acero del Termo Senda", label: "Detalle de la tapa" },
    ],
    variants: [
      { capacity: "500 ml", priceInCents: 6990, available: true },
      { capacity: "750 ml", priceInCents: 8490, available: true },
      { capacity: "1 litro", priceInCents: 9990, available: false },
    ],
  };
}

export type DemoProduct = ReturnType<typeof getDemoProduct>;

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Armchair, Backpack, BedDouble, Coffee, Droplets, Footprints, Gem, Headphones, Keyboard, LampDesk, Leaf, type LucideIcon, Mouse, Shirt, Smartphone, Sparkles, SprayCan, Sun, Watch, Wind, Glasses } from "lucide-react";
import sharp from "sharp";

export const CATEGORIES = {
  joyeria: { name: "Joyería", colors: ["#f6edd8", "#8a6d1d"] },
  moda: { name: "Moda", colors: ["#e8e3f3", "#4b3d7a"] },
  "salud-y-belleza": { name: "Salud y belleza", colors: ["#f9e2e6", "#9c3552"] },
  tecnologia: { name: "Tecnología", colors: ["#dfe9f3", "#1f4e79"] },
  hogar: { name: "Hogar", colors: ["#e3eee0", "#35623a"] },
};

// name, categoría, icono, precio en soles, stock por variante y, si tiene, opción con sus valores.
type Demo = [string, keyof typeof CATEGORIES, LucideIcon, number, number, [string, string[]]?];

export const PRODUCTS: Demo[] = [
  ["Anillo Aurora", "joyeria", Gem, 129.9, 8, ["Talla", ["6", "7", "8"]]],
  ["Collar Luna", "joyeria", Sparkles, 89, 15],
  ["Reloj Meridiano", "joyeria", Watch, 249, 5, ["Color", ["Negro", "Dorado"]]],
  ["Aretes Brisa", "joyeria", Gem, 45.5, 0],
  ["Polo Básico", "moda", Shirt, 39.9, 20, ["Talla", ["S", "M", "L"]]],
  ["Zapatillas Ruta", "moda", Footprints, 189, 6, ["Talla", ["38", "40", "42"]]],
  ["Mochila Andina", "moda", Backpack, 119, 12],
  ["Lentes Verano", "moda", Glasses, 59.9, 1],
  ["Sérum Facial", "salud-y-belleza", Droplets, 72, 25],
  ["Perfume Flor de Cactus", "salud-y-belleza", SprayCan, 154, 9, ["Tamaño", ["50 ml", "100 ml"]]],
  ["Protector Solar", "salud-y-belleza", Sun, 48.9, 30],
  ["Secadora Compacta", "salud-y-belleza", Wind, 99, 4],
  ["Audífonos Onda", "tecnologia", Headphones, 179, 14, ["Color", ["Negro", "Blanco"]]],
  ["Teclado Mecánico", "tecnologia", Keyboard, 229, 7],
  ["Mouse Inalámbrico", "tecnologia", Mouse, 54.9, 40],
  ["Celular Nova 5", "tecnologia", Smartphone, 899, 3, ["Memoria", ["128 GB", "256 GB"]]],
  ["Lámpara de Escritorio", "hogar", LampDesk, 84.9, 10],
  ["Juego de Sábanas", "hogar", BedDouble, 134, 8, ["Tamaño", ["Queen", "King"]]],
  ["Cafetera de Goteo", "hogar", Coffee, 159, 2],
  ["Sillón Nido", "hogar", Armchair, 649, 2],
  ["Planta Decorativa", "hogar", Leaf, 29.9, 18],
];

/** Ilustración propia a partir de un icono de lucide (ISC): no hay fotos de terceros en los datos de prueba. */
export function illustration(Icon: LucideIcon, [background, color]: string[]) {
  const icon = renderToStaticMarkup(createElement(Icon, { x: 300, y: 300, size: 600, color, strokeWidth: 1 }));
  return sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><rect width="1200" height="1200" fill="${background}"/><circle cx="600" cy="600" r="420" fill="#fff" opacity=".55"/>${icon}</svg>`)).png().toBuffer();
}

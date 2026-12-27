import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { expect, it } from "vitest";
import { catalogHref, filters, money, options, quantity, sku, slug, slugify } from "../../src/modules/catalog/application/input";
import { prepareImage } from "../../src/modules/catalog/infrastructure/images";

it("normaliza la identidad de opciones, slugs y SKU", () => {
  expect(slug(" Termo-Senda ")).toBe("termo-senda");
  expect(sku("s2-azul_500")).toBe("S2-AZUL_500");
  expect(options("Color: Azul\n Capacidad: 500 ml")).toEqual(options("CAPACIDAD: 500 ml\ncolor: azul"));
  expect(() => options("Color: azul\ncolor: rojo")).toThrow();
});

it("valida importes exactos y cantidades enteras", () => {
  expect(money("69,9")).toBe(6990n);
  expect(() => money("12.345")).toThrow();
  expect(() => money("0")).toThrow();
  expect(() => quantity("-1")).toThrow();
  expect(() => quantity("1.2")).toThrow();
});

it("preserva filtros en la página siguiente y muestra errores de precio", () => {
  const query = filters({ q: "termo verde", categoria: "aire-libre", min: "28", "op.color": "verde" });
  expect(catalogHref(query, 2)).toBe("/catalogo?q=termo+verde&categoria=aire-libre&min=28&op.color=verde&pagina=2");
  expect(filters({ min: "90", max: "15" }).error).toContain("mínimo");
});

it("decodifica la imagen y entrega dos derivados sin metadatos EXIF", async () => {
  const image = await prepareImage(await readFile("public/images/termo-senda.webp"));
  expect(await sharp(image.small).metadata()).toMatchObject({ format: "webp" });
  expect((await sharp(image.small).metadata()).width).toBeLessThanOrEqual(480);
  expect((await sharp(image.large).metadata()).exif).toBeUndefined();
});

it("rechaza archivos inválidos y SVG aunque se presenten como fotos", async () => {
  await expect(prepareImage(Buffer.from("archivo inválido"))).rejects.toThrow();
  await expect(prepareImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'))).rejects.toThrow(/estático/);
});

it("propone un slug válido a partir del nombre", () => {
  expect(slugify("  Cámara Ñandú 4K! ")).toBe("camara-nandu-4k");
  expect(slug(slugify("Olla: 2 L / roja"))).toBe("olla-2-l-roja");
});

it("acepta solo órdenes conocidos y los conserva en el enlace", () => {
  expect(catalogHref(filters({ orden: "precio-desc" }), 1)).toBe("/catalogo?orden=precio-desc");
  expect(filters({ orden: "precio; drop table" }).sort).toBe("");
});

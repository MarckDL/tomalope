import { describe, expect, it } from "vitest";
import { getDemoProduct } from "../../src/modules/catalog/application/get-demo-product";
import { formatPrice } from "../../src/modules/catalog/format-price";
import { hasOwnerAccess } from "../../src/modules/identity/owner-access";

describe("ficha sintética", () => {
  it("representa el precio en soles y distingue una variante agotada", () => {
    const product = getDemoProduct();

    expect(formatPrice(product.variants[0].priceInCents)).toMatch(/^S\/\s*69\.90$/);
    expect(product.variants.find(({ capacity }) => capacity === "1 litro")?.available).toBe(false);
  });
});

describe("barrera de propietario en S1", () => {
  it("exige rol de propietario y segundo factor habilitado", () => {
    expect(hasOwnerAccess(["customer"], true)).toBe(false);
    expect(hasOwnerAccess(["owner"], false)).toBe(false);
    expect(hasOwnerAccess(["owner"], true)).toBe(true);
    expect(hasOwnerAccess([], true)).toBe(false);
  });
});

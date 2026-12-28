import { expect, it } from "vitest";
import { returnPath } from "../../src/modules/identity/return-path";

it("solo devuelve páginas de la tienda", () => {
  for (const path of ["/producto/termo-senda", "/catalogo", "/carrito", "/comprar"]) expect(returnPath(path)).toBe(path);
  for (const value of ["https://malo.example", "//malo.example", "/\\malo.example", "/admin/catalogo", "/producto/../admin", "/producto/a?x=1", undefined, ["/carrito"]]) {
    expect(returnPath(value)).toBeUndefined();
  }
});

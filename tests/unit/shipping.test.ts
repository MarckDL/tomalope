import { expect, it } from "vitest";
import { parseAddress } from "../../src/modules/shipping/address";
import { shippingQuote } from "../../src/modules/shipping/quote";
import { DEPARTMENTS, districtsOf, provincesOf } from "../../src/modules/shipping/ubigeo";

const at = (district: string, department = "Lima", province = department) => ({ department, province, district });

it("cotiza según zona y subtotal", () => {
  expect(shippingQuote(at("  San Martín de Porres "), 18_000).cents).toBe(0);
  expect(shippingQuote(at("Comas"), 17_999).cents).toBe(1_500);
  expect(shippingQuote(at("San Juan de Lurigancho"), 100).cents).toBe(1_000);
  expect(shippingQuote(at("Ventanilla", "Callao"), 100).cents).toBe(1_000);
  expect(shippingQuote(at("Miraflores"), 100).cents).toBe(1_500);
  expect(shippingQuote(at("Comas", "Lima", "Huaral"), 50_000).cents).toBe(1_500);
  expect(shippingQuote(at("Wanchaq", "Cusco", "Cusco"), 100)).toEqual({ cents: 0, label: "Lo pagas al recibir (Shalom)" });
});

it("valida la dirección", () => {
  const value = { recipient: "Cliente Sintético", phone: "987 654 321", department: "Lima", province: "Lima", district: "Comas", line: "Av. Prueba 123", reference: "" };
  expect(parseAddress(value)).toEqual({ ...value, phone: "987654321" });
  for (const bad of [{ phone: "12345678" }, { department: "Narnia" }, { recipient: " " }, { line: "a".repeat(161) }, { district: "Co\u0000mas" }, { district: "Miraflores", province: "Cusco" }, { province: "__proto__" }, { department: "constructor" }]) {
    expect(typeof parseAddress({ ...value, ...bad })).toBe("string");
  }
});

it("trae el ubigeo completo", () => {
  const provinces = DEPARTMENTS.flatMap((department) => provincesOf(department).map((province) => districtsOf(department, province)));
  expect([DEPARTMENTS.length, provinces.length, provinces.flat().length]).toEqual([25, 197, 1891]);
});

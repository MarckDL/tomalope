import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("la ficha carga, permite cambiar galería y variante, y mantiene el ancho", async ({ page }) => {
  await page.goto("/demo/termo-senda");
  await expect(page).toHaveURL(/\/demo\/termo-senda$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Termo Senda");
  const image = page.getByRole("img", { name: "Termo verde salvia visto de frente" });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ir al contenido" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const detail = page.getByRole("button", { name: "Detalle de la tapa" });
  await detail.click();
  await expect(detail).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: /Detalle de la tapa y la banda/ })).toBeVisible();

  const selectedCapacity = page.getByRole("radio", { name: "500 ml" });
  await selectedCapacity.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "750 ml" })).toBeChecked();
  await expect(page.getByRole("status")).toContainText("84.90");

  await page.getByText("1 litro", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Agotado");
  await expect(page.getByRole("button", { name: "Añadir al carrito" })).toBeDisabled();

  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(page.viewportSize()!.width);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});

test("el endpoint de salud responde sin datos sensibles", async ({ request }) => {
  const response = await request.get("/api/health");
  await expect(response).toBeOK();
  expect(await response.json()).toEqual({ status: "ok" });
});

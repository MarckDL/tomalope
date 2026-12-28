import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import { user, userRole } from "../../src/server/db/identity-schema";
import { provisionOwner } from "../../src/server/provision-owner";
import { connectCatalogTestDatabase } from "../support/catalog-db";
import { codeFromTotpUri } from "../support/totp";

test("la portada filtra el catálogo y la ficha muestra el stock de la variante", async ({ page }) => {
  await page.goto("/catalogo");
  await expect(page.getByRole("heading", { name: "Catálogo", exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Buscar por nombre" }).fill("Termo");
  await expect(page).toHaveURL(/q=Termo/);
  await page.getByRole("combobox", { name: "Ordenar" }).click();
  await page.getByRole("option", { name: "Precio: menor a mayor" }).click();
  await expect(page).toHaveURL(/orden=precio-asc/);
  await page.getByRole("navigation", { name: "Categorías" }).getByRole("link", { name: "Aire libre" }).click();
  await expect(page).toHaveURL(/categoria=aire-libre/);
  await expect(page.getByRole("link", { name: /Termo Escritorio/ })).toHaveCount(0);
  await page.getByRole("slider", { name: /Precio máximo/ }).press("ArrowLeft");
  await expect(page).toHaveURL(/max=990/);
  await expect(page.getByRole("status")).toHaveText("1 producto encontrado");
  // Al filtrar, Next deja el <title> vacío un instante: axe mide la misma vista recién cargada.
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  const card = page.getByRole("link", { name: /Termo Senda/ });
  await card.click();
  const dialog = page.getByRole("dialog", { name: "Termo Senda" });
  await expect(dialog).toContainText("Aire libre");
  // El contraste se mide con el modal ya opaco, no a mitad del fundido.
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
  expect((await new AxeBuilder({ page }).include("[role=dialog]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(card).toBeFocused();
  await card.click();
  await dialog.getByRole("link", { name: "Ver ficha completa" }).click();
  await expect(page).toHaveURL(/\/producto\/termo-senda$/);
  await expect(page.getByRole("heading", { name: "Termo Senda" })).toBeVisible();
  await expect.poll(() => page.getByRole("img", { name: "Termo verde salvia visto de frente" })
    .evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.getByText("1 litro", { exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Agotado");
});

test("el panel exige MFA y bloquea al propietario tras revocarle el rol", async ({ page, baseURL }, testInfo) => {
  test.skip(testInfo.project.name === "movil", "Flujo de administración en escritorio.");
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!baseURL || !secret) throw new Error("Falta la configuración de autenticación de Playwright.");
  const connection = connectCatalogTestDatabase();
  const email = `s2-e2e-${randomUUID()}@example.test`;
  const password = "synthetic-owner-password-e2e";
  let uri = "";
  let actor: string | undefined;
  try {
    await page.goto("/admin/catalogo");
    await expect(page).toHaveURL(/\/admin\/acceso$/);
    // El registro es de clientes; activar MFA sigue reservado al alta de propietarios.
    expect((await page.request.post("/api/auth/two-factor/enable", { data: { password } })).status()).toBe(404);
    actor = await provisionOwner(connection.db, { origin: baseURL, secret }, { email, password }, async (value) => {
      uri = value;
      return codeFromTotpUri(value);
    });
    await page.getByLabel("Correo").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByLabel("Código de autenticación")).toBeVisible();
    await page.getByLabel("Código de autenticación").fill(codeFromTotpUri(uri));
    await page.getByRole("button", { name: "Verificar código" }).click();
    await expect(page.getByRole("heading", { name: "Gestionar catálogo" })).toBeVisible();
    await connection.db.delete(userRole).where(eq(userRole.userId, actor));
    await page.reload();
    await expect(page.getByRole("heading", { name: "Acceso restringido" })).toBeVisible();
  } finally {
    if (actor) await connection.db.delete(user).where(eq(user.id, actor));
    await connection.close();
  }
});

test("el botón de tema cambia a oscuro y se conserva al recargar", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Cambiar entre modo claro y oscuro" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
});

test("la portada lleva al catálogo, el buscador funciona y la cabecera no desborda", async ({ page }) => {
  await page.goto("/");
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  const axe = async () => expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await expect(page.getByRole("heading", { name: "Novedades" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ingresar" })).toBeInViewport();
  await fits();
  await axe();
  // Ninguna categoría destacada puede acabar en una lista vacía.
  await page.getByRole("link", { name: "Joyería", exact: true }).click();
  await expect(page).toHaveURL(/categoria=joyeria/);
  await expect(page.getByRole("link", { name: /Collar Luna/ })).toBeVisible();
  await page.getByRole("searchbox", { name: "Buscar productos" }).fill("senda");
  await page.getByRole("button", { name: "Buscar en la tienda" }).click();
  await expect(page).toHaveURL(/\/catalogo\?q=senda$/);
  await expect(page.getByRole("link", { name: /Termo Escritorio/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Todo" }).click();
  const menu = page.getByRole("dialog", { name: "Categorías" });
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
  await axe();
  await menu.getByRole("link", { name: "Aire libre" }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/categoria=aire-libre/);
  await fits();
});

test("un filtro pulsado mientras se escribe no pierde la búsqueda ni el foco", async ({ page }) => {
  await page.goto("/catalogo?max=abc");
  await expect(page.getByRole("slider", { name: /sin límite/ })).toBeVisible();
  await page.goto("/catalogo");
  await page.getByRole("searchbox", { name: "Buscar por nombre" }).fill("senda");
  await page.getByRole("navigation", { name: "Categorías" }).getByRole("link", { name: "Aire libre" }).click();
  await expect(page).toHaveURL(/q=senda&categoria=aire-libre/);
  const sort = page.getByRole("combobox", { name: "Ordenar" });
  await sort.click();
  await page.getByRole("option", { name: "Precio: mayor a menor" }).click();
  await expect(page).toHaveURL(/orden=precio-desc/);
  await expect(sort).toBeFocused();
});

test("las respuestas llevan cabeceras de seguridad", async ({ request }) => {
  const headers = (await request.get("/crear-clave")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-content-type-options"]).toBe("nosniff");
});

test("sin JavaScript, la contraseña no acaba en la dirección", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of ["/ingresar", "/admin/acceso"]) {
    await page.goto(path);
    await page.getByLabel("Correo").fill("alguien@example.com");
    await page.getByLabel("Contraseña", { exact: true }).fill("secreta-123456");
    await page.getByLabel("Contraseña", { exact: true }).press("Enter");
    await page.waitForLoadState();
    expect(page.url()).not.toContain("secreta");
  }
  await context.close();
});

test("repetir la categoría activa no deja un filtro pendiente", async ({ page }) => {
  await page.goto("/catalogo?categoria=oficina");
  const categories = page.getByRole("navigation", { name: "Categorías" });
  await categories.getByRole("link", { name: "Oficina" }).click();
  await page.getByRole("button", { name: "Todo" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Aire libre" }).click();
  await expect(page).toHaveURL(/categoria=aire-libre/);
  await page.getByRole("combobox", { name: "Ordenar" }).click();
  await page.getByRole("option", { name: "Precio: menor a mayor" }).click();
  await expect(page).toHaveURL(/categoria=aire-libre&orden=precio-asc/);
});

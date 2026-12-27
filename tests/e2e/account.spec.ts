import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { loadEnvConfig } from "@next/env";
import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import { user, verification } from "../../src/server/db/identity-schema";
import { connectCatalogTestDatabase } from "../support/catalog-db";

loadEnvConfig(process.cwd());

// Un solo recorrido por ejecución: el límite de intentos de ingreso es compartido.
test("un cliente se registra, verifica su correo, ingresa y cierra sesión", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "escritorio", "Recorrido en móvil; el flujo no cambia en escritorio.");
  test.setTimeout(90_000);
  const connection = connectCatalogTestDatabase();
  const email = `s3-e2e-${randomUUID()}@example.test`;
  const password = "cliente-sintetico-e2e";
  const axe = async () => expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  try {
    await page.goto("/cuenta");
    await expect(page).toHaveURL(/\/ingresar$/);
    await axe();

    await page.getByRole("link", { name: "Crear cuenta" }).click();
    await expect(page.getByRole("heading", { name: "Crear cuenta" })).toBeVisible();
    await axe();
    await page.getByLabel("Nombre").fill("Cliente de prueba");
    await page.getByLabel("Correo").fill(email);
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page.getByRole("status")).toContainText("Revisa tu correo");

    // El token del enlace se lee de la base en lugar del correo.
    const [{ id }] = await connection.db.select({ id: user.id }).from(user).where(eq(user.email, email));
    const [{ identifier }] = await connection.db.select({ identifier: verification.identifier }).from(verification).where(eq(verification.value, id));
    await page.goto(`/crear-clave?token=${identifier.replace("reset-password:", "")}`);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Mostrar contraseña" }).click();
    await expect(page.getByLabel("Contraseña", { exact: true })).toHaveAttribute("type", "text");
    await axe();
    await page.getByRole("button", { name: "Activar cuenta" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Correo verificado" })).toBeVisible();
    await page.getByLabel("Correo").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page.getByRole("button", { name: "¡Listo!" })).toBeVisible();

    await expect(page).toHaveURL(/\/cuenta$/);
    await expect(page.getByRole("main").getByText(email)).toBeVisible();
    await expect(page.getByRole("button", { name: "Mi cuenta: Cliente" })).toBeVisible();
    await axe();
    await page.getByLabel("Nombre").fill("Marta de prueba");
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("status")).toHaveText("Datos guardados.");
    await expect(page.getByRole("button", { name: "Mi cuenta: Marta" })).toBeVisible();
    await page.goto("/admin/catalogo");
    await expect(page.getByLabel("Nuevo producto")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /catálogo/i })).toHaveCount(0);

    // Carrito: desde la ficha, desde la tarjeta y el modal, ajustar, recargar y vaciar.
    const toast = page.getByRole("region", { name: /Aviso/ });
    const count = (units: number) => page.getByRole("link", { name: `Carrito: ${units} ${units === 1 ? "unidad" : "unidades"}` });
    await page.goto("/producto/termo-senda");
    await page.getByRole("button", { name: "Agregar una unidad" }).click();
    await page.getByRole("button", { name: "Agregar al carrito" }).click();
    await expect(toast).toContainText("Agregado al carrito con éxito");
    await expect(count(2)).toBeVisible();
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
    await axe();
    await page.goto("/catalogo");
    await page.getByRole("button", { name: "Agregar Termo Senda al carrito" }).click();
    const dialog = page.getByRole("dialog", { name: "Termo Senda" });
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
    await axe();
    await dialog.getByRole("button", { name: "Agregar al carrito" }).click();
    await expect(dialog).toBeHidden();
    await expect(count(3)).toBeVisible();
    await toast.getByRole("link", { name: "Ver carrito" }).click();
    await expect(page.getByRole("heading", { name: "Bolsa de compras" })).toBeVisible();
    await page.getByRole("button", { name: "Agregar una unidad" }).click();
    await expect(count(4)).toBeVisible();
    await page.reload();
    await expect(page.getByRole("group", { name: "Cantidad de Termo Senda" })).toContainText("4");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    await axe();
    await page.getByRole("button", { name: "Eliminar Termo Senda" }).click();
    await expect(page.getByRole("heading", { name: "Tu bolsa de compras está vacía" })).toBeVisible();

    // Sin sesión: "Agregar" lleva a ingresar y vuelve al producto.
    await page.context().clearCookies();
    await page.goto("/producto/termo-senda");
    await page.getByRole("button", { name: "Agregar al carrito" }).click();
    await expect(page).toHaveURL(/\/ingresar\?volver=\/producto\/termo-senda$/);
    await page.getByLabel("Correo").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page).toHaveURL("/producto/termo-senda");

    await page.goto("/cuenta");
    await page.getByRole("button", { name: "Mi cuenta: Marta" }).click();
    await page.getByRole("menuitem", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/ingresar$/);
    await expect(page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Ingresar" })).toBeVisible();
  } finally {
    await connection.db.delete(user).where(eq(user.email, email));
    await connection.close();
  }
});

test("el botón de Google lleva a la pantalla de Google con la URL de retorno correcta", async ({ page, baseURL }, testInfo) => {
  test.skip(testInfo.project.name === "escritorio", "Recorrido en móvil; el flujo no cambia en escritorio.");
  let target = "";
  await page.route("https://accounts.google.com/**", (route) => { target = route.request().url(); return route.fulfill({ body: "Google" }); });
  await page.goto("/ingresar");
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await expect.poll(() => target).toContain(encodeURIComponent(`${baseURL}/api/auth/callback/google`));
});

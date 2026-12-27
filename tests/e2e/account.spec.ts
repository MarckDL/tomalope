import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { loadEnvConfig } from "@next/env";
import { expect, test } from "@playwright/test";
import { eq } from "drizzle-orm";
import { user } from "../../src/server/db/identity-schema";
import { connectCatalogTestDatabase } from "../support/catalog-db";

loadEnvConfig(process.cwd());

// Un solo recorrido por ejecución: el límite de intentos de ingreso es compartido.
test("un cliente se registra, verifica su correo, ingresa y cierra sesión", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "escritorio", "Recorrido en móvil; el flujo no cambia en escritorio.");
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
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Mostrar contraseña" }).click();
    await expect(page.getByLabel("Contraseña", { exact: true })).toHaveAttribute("type", "text");
    await axe();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page.getByRole("status")).toContainText("Revisa tu correo");

    // El enlace sale en la terminal del servidor; aquí se simula el paso ya cumplido.
    await connection.db.update(user).set({ emailVerified: true }).where(eq(user.email, email));
    await page.goto("/ingresar?verificado=1");
    await expect(page.getByRole("status").filter({ hasText: "Correo verificado" })).toBeVisible();
    await page.getByLabel("Correo").fill(email);
    await page.getByLabel("Contraseña", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Ingresar" }).click();
    await expect(page.getByRole("button", { name: "¡Listo!" })).toBeVisible();

    await expect(page).toHaveURL(/\/cuenta$/);
    await expect(page.getByText(email)).toBeVisible();
    await expect(page.getByRole("link", { name: "Mi cuenta" })).toBeVisible();
    await axe();
    await page.goto("/admin/catalogo");
    await expect(page.getByLabel("Nuevo producto")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /catálogo/i })).toHaveCount(0);

    await page.goto("/cuenta");
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(/\/ingresar$/);
    await expect(page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Ingresar" })).toBeVisible();
  } finally {
    await connection.db.delete(user).where(eq(user.email, email));
    await connection.close();
  }
});

test("HEAD sobre la autenticación no rompe el servidor", async ({ request }) => {
  expect((await request.head("/api/auth/verify-email")).status()).toBeLessThan(500);
});

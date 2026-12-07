import { expect, test } from "@playwright/test";
import pkg from "../package.json";

// Pruebas de humo de la versión desplegada. No envían el formulario de
// contacto para no dejar datos de prueba en staging.

test("la portada muestra el nombre y la versión", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Task Teams" })).toBeVisible();
  await expect(page.getByText(`Versión ${pkg.version}`)).toBeVisible();
});

test("el enlace de la portada lleva a Contacto", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Contacto" }).click();
  await expect(page).toHaveURL(/\/contacto$/);
  await expect(page.getByRole("heading", { level: 1, name: "Contacto" })).toBeVisible();
});

test("el formulario de contacto no se envía vacío", async ({ page }) => {
  await page.goto("/contacto");
  const nombre = page.getByLabel("Nombre");
  await expect(nombre).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await page.getByRole("button", { name: "Enviar" }).click();
  // Los campos son required: el navegador frena el envío y la página no cambia.
  await expect(nombre).toHaveJSProperty("validity.valueMissing", true);
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("/api/health responde con la versión del commit", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok", version: pkg.version });
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { APP_NAME } from "../lib/app-info";

// TT-010: 404 page with a link back to the home page.
const missingPath = "/no-existe";

test("una ruta inexistente responde 404 y muestra «Página no encontrada»", async ({ page }) => {
  const response = await page.goto(missingPath);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Página no encontrada" })).toBeVisible();
  // Scoped to <main>: the footer also contains the app name.
  await expect(page.getByRole("main").getByText(APP_NAME, { exact: false })).toBeVisible();
});

test("«Volver al inicio» lleva a la portada", async ({ page }) => {
  await page.goto(missingPath);
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: APP_NAME })).toBeVisible();
});

test("la página 404 no tiene violaciones de accesibilidad", async ({ page }) => {
  await page.goto(missingPath);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const summary = result.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
});

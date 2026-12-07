import { expect, test } from "@playwright/test";

// PRUEBA DE BLOQUEO: falla a propósito. Esta rama no se fusiona.
test("falla a propósito para comprobar que producción no se promueve", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Este título no existe" })).toBeVisible({
    timeout: 3000,
  });
});

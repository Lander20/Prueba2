import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Accesibilidad con axe: WCAG 2.1 A y AA. Cualquier violación deja la prueba
// en rojo y detiene el paso a producción.
const paginas = ["/", "/contacto"];

for (const ruta of paginas) {
  test(`${ruta} no tiene violaciones de accesibilidad`, async ({ page }) => {
    await page.goto(ruta);
    const resultado = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const resumen = resultado.violations.map(
      (v) =>
        `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
    );
    expect(resumen, resumen.join("\n")).toEqual([]);
  });
}

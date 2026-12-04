import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import RootLayout from "@/app/layout";
import { SiteFooter } from "@/app/site-footer";
import { APP_NAME, footerText } from "@/lib/app-info";

// React may separate adjacent text nodes with empty comments; they don't matter here.
function clean(html: string): string {
  return html.replaceAll("<!-- -->", "");
}

const currentYear = new Date().getFullYear();

describe("footerText", () => {
  it("combina el año y el nombre de la app", () => {
    expect(footerText("Task Teams", 2026)).toBe("© 2026 Task Teams");
  });

  it("usa APP_NAME y el año actual por defecto", () => {
    expect(footerText()).toBe(`© ${currentYear} ${APP_NAME}`);
  });
});

describe("SiteFooter", () => {
  it("refleja el nombre y el año recibidos", () => {
    const html = clean(
      renderToStaticMarkup(createElement(SiteFooter, { appName: "Otro Nombre", year: 2030 })),
    );
    expect(html).toContain("<footer>");
    expect(html).toContain("© 2030 Otro Nombre");
  });

  it("muestra el año actual y Task Teams sin props", () => {
    const html = clean(renderToStaticMarkup(createElement(SiteFooter)));
    expect(html).toContain(`© ${currentYear} Task Teams`);
  });
});

describe("RootLayout", () => {
  it("monta el footer en todas las páginas", () => {
    const html = clean(
      // RootLayout has no hooks, so calling it directly yields the same tree React would render.
      renderToStaticMarkup(RootLayout({ children: createElement("main", null, "x") })),
    );
    expect(html).toContain("<main>x</main>");
    expect(html).toContain("<footer>");
    expect(html).toContain(`© ${currentYear} ${APP_NAME}`);
    expect(html.indexOf("<main>")).toBeLessThan(html.indexOf("<footer>"));
  });
});

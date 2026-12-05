import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import { APP_NAME } from "@/lib/app-info";

// React may separate adjacent text nodes with empty comments; they don't matter here.
function clean(html: string): string {
  return html.replaceAll("<!-- -->", "");
}

const tagline = "<p>Gestiona las tareas de tu equipo en un solo lugar.</p>";

describe("HomePage", () => {
  const html = clean(renderToStaticMarkup(createElement(HomePage)));

  it("mantiene el título con el nombre de la app", () => {
    expect(html).toContain(`<h1>${APP_NAME}</h1>`);
  });

  it("muestra el texto descriptivo justo debajo del título", () => {
    expect(html).toContain(tagline);
    expect(html.indexOf("</h1>")).toBeLessThan(html.indexOf(tagline));
    expect(html.indexOf(tagline)).toBeLessThan(html.indexOf("Versión"));
  });
});

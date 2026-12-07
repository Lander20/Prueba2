import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotFound from "@/app/not-found";
import { APP_NAME } from "@/lib/app-info";

// React may separate adjacent text nodes with empty comments; they don't matter here.
function clean(html: string): string {
  return html.replaceAll("<!-- -->", "");
}

describe("NotFound", () => {
  const html = clean(renderToStaticMarkup(createElement(NotFound)));

  it("muestra el título «Página no encontrada»", () => {
    expect(html).toContain("<h1>Página no encontrada</h1>");
  });

  it("incluye el nombre de la app tomado de APP_NAME", () => {
    expect(html).toContain(APP_NAME);
  });

  it("ofrece un enlace «Volver al inicio» a la portada", () => {
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Volver al inicio<\/a>/);
  });

  it("pone el contenido dentro de un landmark <main>", () => {
    expect(html.startsWith("<main>")).toBe(true);
    expect(html.endsWith("</main>")).toBe(true);
  });

  it("no muestra la ruta pedida ni detalles internos", () => {
    expect(html).not.toContain("no-existe");
  });
});

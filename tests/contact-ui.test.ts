import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ContactConfirmation } from "@/app/contacto/confirmation";

// React may separate adjacent text nodes with empty comments; they don't matter here.
function render(name: string): string {
  return renderToStaticMarkup(createElement(ContactConfirmation, { name })).replaceAll(
    "<!-- -->",
    "",
  );
}

describe("ContactConfirmation", () => {
  it("muestra el nombre como texto escapado, sin ejecutar HTML", () => {
    const html = render('<script>alert("x")</script><b>Ana</b>');

    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;b&gt;Ana&lt;/b&gt;");
  });

  it("incluye el mensaje de confirmación", () => {
    const html = render("Ana");
    expect(html).toContain("¡Gracias, Ana! Te escribiremos pronto.");
  });
});

describe("app/contacto", () => {
  it("no usa dangerouslySetInnerHTML", async () => {
    const dir = path.join(process.cwd(), "app", "contacto");
    const files = await readdir(dir);
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const source = await readFile(path.join(dir, file), "utf8");
      expect(source, file).not.toContain("dangerouslySetInnerHTML");
    }
  });
});

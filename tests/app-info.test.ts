import { describe, expect, it } from "vitest";
import { APP_NAME, APP_VERSION } from "@/lib/app-info";
import pkg from "../package.json";

describe("app-info", () => {
  it("expone el nombre de la aplicación", () => {
    expect(APP_NAME).toBe("Task Teams");
  });

  it("expone la versión declarada en package.json", () => {
    expect(APP_VERSION).toBe(pkg.version);
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+(?:-[\w.]+)?$/);
  });
});

import { describe, expect, it } from "vitest";
import nextConfig, { securityHeaders } from "@/next.config";

const required = [
  "Content-Security-Policy",
  "X-Frame-Options",
  "X-Content-Type-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Strict-Transport-Security",
];

describe("cabeceras de seguridad", () => {
  it("incluye las cabeceras que ZAP exige", () => {
    const keys = securityHeaders.map((h) => h.key);
    for (const key of required) expect(keys).toContain(key);
  });

  it("las aplica a todas las rutas y oculta X-Powered-By", async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    const rules = await nextConfig.headers!();
    expect(rules).toEqual([{ source: "/:path*", headers: securityHeaders }]);
  });

  it("la CSP impide incrustar el sitio y cargar plugins", () => {
    const csp = securityHeaders.find((h) => h.key === "Content-Security-Policy")!.value;
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("unsafe-eval");
  });
});

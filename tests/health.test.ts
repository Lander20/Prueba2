import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";
import { APP_VERSION } from "@/lib/app-info";
import { getHealthStatus } from "@/lib/health";
import pkg from "../package.json";

describe("health", () => {
  it("devuelve status ok y la versión de package.json", () => {
    expect(getHealthStatus()).toEqual({ status: "ok", version: pkg.version });
  });

  it("usa la versión expuesta por app-info", () => {
    expect(getHealthStatus().version).toBe(APP_VERSION);
  });

  it("GET /api/health responde 200 sin caché", async () => {
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ status: "ok", version: pkg.version });
  });
});

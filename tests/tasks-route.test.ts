import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/tasks/route";

describe("GET /api/tasks", () => {
  it("responde 200 con las tareas de team-a", async () => {
    const res = GET(new NextRequest("http://localhost/api/tasks?teamId=team-a"));
    expect(res.status).toBe(200);
    const tasks: { teamId: string }[] = await res.json();
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((task) => task.teamId === "team-a")).toBe(true);
  });
});

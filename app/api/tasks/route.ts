import { NextResponse, type NextRequest } from "next/server";
import { listSampleTasks } from "@/lib/tasks/sample";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const teamId = request.nextUrl.searchParams.get("teamId");
  return NextResponse.json(listSampleTasks(teamId), {
    headers: { "Cache-Control": "no-store" },
  });
}

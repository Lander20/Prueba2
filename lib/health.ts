import { APP_VERSION } from "@/lib/app-info";

export type HealthStatus = { status: "ok"; version: string };

export function getHealthStatus(): HealthStatus {
  return { status: "ok", version: APP_VERSION };
}

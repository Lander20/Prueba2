import pkg from "../package.json";

export const APP_NAME = "Task Teams";

// Read from package.json at build time: npm_package_version only exists when run through npm.
export const APP_VERSION: string = pkg.version;

export function footerText(
  appName: string = APP_NAME,
  year: number = new Date().getFullYear(),
): string {
  return `© ${year} ${appName}`;
}

const os = require("node:os");
export const HOSTNAME: string = os.hostname();

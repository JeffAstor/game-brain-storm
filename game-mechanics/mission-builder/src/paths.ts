import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const sourceDir = dirname(fileURLToPath(import.meta.url));

/** mission-builder/ — the folder that holds package.json, data/, and docs/. */
export function packageRoot(): string {
  return dirname(sourceDir);
}

export function defaultDataDir(): string {
  return join(packageRoot(), "data");
}

export function defaultDocsDir(): string {
  return join(packageRoot(), "docs");
}

export function defaultMissionsDir(): string {
  return join(defaultDataDir(), "missions");
}

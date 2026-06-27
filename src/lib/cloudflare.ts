import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";

export type CloudflareEnv = {
  DB?: D1Database;
  ADMIN_PASSWORD?: string;
  APP_ORIGIN?: string;
};

export function getCloudflareEnv(): CloudflareEnv {
  try {
    return getCloudflareContext().env as CloudflareEnv;
  } catch {
    return process.env as CloudflareEnv;
  }
}

import { getCloudflareEnv } from "@/lib/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";

export type LinkRow = {
  id: string;
  original_url: string;
  roblox_only: number;
  created_at: string;
};

export type AnalyticsRow = {
  id: string;
  original_url: string;
  created_at: string;
  total_clicks: number;
  country: string | null;
  device: string | null;
};

export function getDb(): D1Database {
  const db = getCloudflareEnv().DB;

  if (!db) {
    throw new Error("Cloudflare D1 binding DB is not configured.");
  }

  return db;
}

export async function getLinkById(id: string): Promise<LinkRow | null> {
  return getDb()
    .prepare(
      "SELECT id, original_url, roblox_only, created_at FROM links WHERE id = ?",
    )
    .bind(id)
    .first<LinkRow>();
}

export async function createLink(
  id: string,
  originalUrl: string,
  robloxOnly: boolean,
) {
  await getDb()
    .prepare(
      "INSERT INTO links (id, original_url, roblox_only) VALUES (?, ?, ?)",
    )
    .bind(id, originalUrl, robloxOnly ? 1 : 0)
    .run();
}

export async function linkExists(id: string): Promise<boolean> {
  const row = await getDb()
    .prepare("SELECT id FROM links WHERE id = ?")
    .bind(id)
    .first<{ id: string }>();

  return Boolean(row);
}

export async function logClick(linkId: string, country: string, device: string) {
  await getDb()
    .prepare("INSERT INTO clicks (link_id, country, device) VALUES (?, ?, ?)")
    .bind(linkId, country, device)
    .run();
}

export async function getAnalyticsRows(): Promise<AnalyticsRow[]> {
  const result = await getDb()
    .prepare(
      `SELECT
        links.id,
        links.original_url,
        links.created_at,
        COUNT(clicks.id) AS total_clicks,
        clicks.country,
        clicks.device
      FROM links
      LEFT JOIN clicks ON clicks.link_id = links.id
      GROUP BY links.id, clicks.country, clicks.device
      ORDER BY links.created_at DESC`,
    )
    .all<AnalyticsRow>();

  return result.results ?? [];
}

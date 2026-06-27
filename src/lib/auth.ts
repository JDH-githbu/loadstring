import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/cloudflare";

export const AUTH_COOKIE = "carbon_admin";

const encoder = new TextEncoder();

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;

  let result = 0;
  for (let i = 0; i < a.length; i += 1) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return result === 0;
}

async function sha256(value: string) {
  const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getAdminPassword() {
  const password = getCloudflareEnv().ADMIN_PASSWORD;

  if (!password) {
    throw new Error("ADMIN_PASSWORD is not configured.");
  }

  return password;
}

export async function createAuthToken() {
  return sha256(`carbon-link:${getAdminPassword()}`);
}

export async function isAuthorized(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${AUTH_COOKIE}=`))
    ?.split("=")[1];

  if (!token) return false;

  return timingSafeEqual(decodeURIComponent(token), await createAuthToken());
}

export async function verifyPassword(password: unknown) {
  if (typeof password !== "string") return false;

  return timingSafeEqual(password, getAdminPassword());
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

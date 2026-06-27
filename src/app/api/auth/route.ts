import { NextResponse } from "next/server";
import { AUTH_COOKIE, createAuthToken, isAuthorized, verifyPassword } from "@/lib/auth";

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export async function GET(request: Request) {
  return NextResponse.json({ authenticated: await isAuthorized(request) });
}

export async function POST(request: Request) {
  const { password } = await request.json();

  if (!(await verifyPassword(password))) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(AUTH_COOKIE, await createAuthToken(), {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(AUTH_COOKIE, "", {
    ...cookieOptions,
    maxAge: 0,
  });

  return response;
}

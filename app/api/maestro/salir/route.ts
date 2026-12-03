import { NextResponse } from "next/server";
import { sessionCookie } from "@/lib/maestro";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie.name, "", {
    ...sessionCookie.options,
    maxAge: 0,
  });
  return response;
}

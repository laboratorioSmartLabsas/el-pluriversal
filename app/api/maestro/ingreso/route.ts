import { NextResponse } from "next/server";
import { passwordMatches, sealSession, sessionCookie } from "@/lib/maestro";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const ip = clientIp(request);
  if (rateLimit(`maestro:${ip}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const raw = await request.text();
  if (raw.length > 2000) {
    return NextResponse.json({ ok: false }, { status: 413 });
  }

  let body: { user?: unknown; password?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const user = typeof body.user === "string" ? body.user : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!passwordMatches(user, password)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookie.name, await sealSession(), sessionCookie.options);
  return response;
}

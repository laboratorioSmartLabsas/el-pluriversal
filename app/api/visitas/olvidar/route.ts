import { NextResponse } from "next/server";
import { openSession, sessionCookie } from "@/lib/maestro";
import { sameOrigin } from "@/lib/same-origin";
import { forgetVisit } from "@/lib/visitas";

const VISIT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const jar = request.headers.get("cookie") ?? "";
  const token = jar.match(
    new RegExp(`(?:^|;\\s*)${sessionCookie.name}=([^;]+)`),
  )?.[1];
  let session = token;
  if (session) {
    try {
      session = decodeURIComponent(session);
    } catch {
      session = token;
    }
  }
  if (!(await openSession(session))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const raw = await request.text();
  if (raw.length > 2000) {
    return NextResponse.json({ ok: false }, { status: 413 });
  }

  let body: { visitId?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (typeof body.visitId !== "string" || !VISIT.test(body.visitId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await forgetVisit(body.visitId);
  return NextResponse.json({ ok: true });
}

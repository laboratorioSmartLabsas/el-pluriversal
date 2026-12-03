import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";
import { touchVisit } from "@/lib/visitas";

const VISIT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function cleanPath(value: unknown) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("..")) {
    return "/";
  }
  return value.slice(0, 80);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (rateLimit(`visitas:${clientIp(request)}`, 400, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const raw = await request.text();
  if (raw.length > 2000) {
    return NextResponse.json({ ok: false }, { status: 413 });
  }

  let body: { visitId?: unknown; path?: unknown; durationMs?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const pathName = cleanPath(body.path);
  if (pathName.startsWith("/maestro") || pathName.startsWith("/api")) {
    return NextResponse.json({ ok: true });
  }
  if (typeof body.visitId !== "string" || !VISIT.test(body.visitId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const jar = request.headers.get("cookie") ?? "";
  const current = jar.match(/(?:^|;\s*)pv_visitante=([^;]+)/)?.[1];
  const visitorId = current && current.length < 80 ? current : randomUUID();
  const durationMs = Number(body.durationMs);
  await touchVisit({
    visitorId,
    visitId: body.visitId,
    path: pathName,
    durationMs: Number.isFinite(durationMs) ? durationMs : 0,
  });

  const response = NextResponse.json({ ok: true });
  if (!current) {
    response.cookies.set("pv_visitante", visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}

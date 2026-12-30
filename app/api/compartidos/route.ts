import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { recordShare, shareCounts } from "@/lib/comunidad";
import { maestroFrom, readerFrom } from "@/lib/lector-request";
import { clientIp, sameSiteWrite } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

function cookieValue(request: Request, name: string) {
  const jar = request.headers.get("cookie") ?? "";
  const match = jar.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  if (!match) return "";
  try {
    return decodeURIComponent(match[1]).trim().slice(0, 80);
  } catch {
    return match[1].trim().slice(0, 80);
  }
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { publicationId?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const publicationId = String(body.publicationId ?? "").trim().slice(0, 80);
  if (!publicationId) return NextResponse.json({ ok: false }, { status: 400 });

  if (await maestroFrom(request)) {
    const count = (await shareCounts()).get(publicationId) ?? 0;
    return NextResponse.json({ ok: true, count });
  }
  if (rateLimit(`compartir:${clientIp(request)}:${publicationId}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Demasiados envíos. Espera un momento." }, { status: 429 });
  }

  const reader = await readerFrom(request);
  const existingVisitor = cookieValue(request, "pv_visitante");
  const visitorId = existingVisitor || randomUUID();
  const actorId = reader ? `lector:${reader.id}` : `visitante:${visitorId}`;

  try {
    const count = await recordShare(publicationId, actorId);
    const response = NextResponse.json({ ok: true, count });
    if (!reader && !existingVisitor) {
      response.cookies.set("pv_visitante", visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return response;
  } catch {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
}

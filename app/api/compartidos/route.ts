import { NextResponse } from "next/server";
import { recordShare, shareCounts } from "@/lib/comunidad";
import { maestroFrom } from "@/lib/lector-request";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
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
  try {
    const count = await recordShare(publicationId);
    return NextResponse.json({ ok: true, count });
  } catch {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
}

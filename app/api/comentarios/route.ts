import { NextResponse } from "next/server";
import { addComment } from "@/lib/comunidad";
import { readerFrom } from "@/lib/lector-request";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: false, error: "Crea un usuario para comentar." }, { status: 401 });
  if (rateLimit(`comentario:${user.id}:${clientIp(request)}`, 40, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Vas muy rápido. Espera un momento." }, { status: 429 });
  }
  const raw = await request.text();
  if (raw.length > 8000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { publicationId?: unknown; parentId?: unknown; text?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    await addComment(
      user.id,
      String(body.publicationId ?? ""),
      String(body.parentId ?? ""),
      String(body.text ?? ""),
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "No se pudo dejar el comentario." }, { status: 400 });
  }
}

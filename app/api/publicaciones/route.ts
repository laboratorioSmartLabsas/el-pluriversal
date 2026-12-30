import { NextResponse } from "next/server";
import { publishPiece } from "@/lib/comunidad";
import { notifyIndexNow } from "@/lib/indice";
import { SITE_ORIGIN } from "@/lib/compartir";
import { maestroFrom } from "@/lib/lector-request";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  if (!(await maestroFrom(request))) return NextResponse.json({ ok: false }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 1_600_000) {
    return NextResponse.json({ ok: false, error: "La imagen es demasiado pesada." }, { status: 413 });
  }
  let body: {
    section?: unknown;
    title?: unknown;
    text?: unknown;
    authorName?: unknown;
    authorSlug?: unknown;
    when?: unknown;
    place?: unknown;
    subsection?: unknown;
    image?: unknown;
  };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const piece = await publishPiece({
      section: String(body.section ?? ""),
      title: String(body.title ?? ""),
      body: String(body.text ?? ""),
      authorName: String(body.authorName ?? ""),
      authorSlug: String(body.authorSlug ?? ""),
      when: String(body.when ?? ""),
      place: String(body.place ?? ""),
      subsection: String(body.subsection ?? ""),
      image: String(body.image ?? ""),
    });
    void notifyIndexNow([
      SITE_ORIGIN,
      `${SITE_ORIGIN}/mapa`,
      `${SITE_ORIGIN}/sitemap.xml`,
      `${SITE_ORIGIN}/p/${piece.id}`,
      ...(piece.authorSlug ? [`${SITE_ORIGIN}/autor/${piece.authorSlug}`] : []),
    ]);
    return NextResponse.json({ ok: true, id: piece.id });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Falta el título, el texto o la imagen, el autor o la nota." },
      { status: 400 },
    );
  }
}

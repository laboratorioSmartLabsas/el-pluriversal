import { NextResponse } from "next/server";
import { toggleFavorite } from "@/lib/comunidad";
import { readerFrom } from "@/lib/lector-request";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: false, error: "Crea un usuario para guardar." }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { publicationId?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const active = await toggleFavorite(user.id, String(body.publicationId ?? ""));
    return NextResponse.json({ ok: true, active });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

import { NextResponse } from "next/server";
import { castVote } from "@/lib/comunidad";
import { readerFrom } from "@/lib/lector-request";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: false, error: "Crea un usuario para votar." }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { commentId?: unknown; value?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const value = body.value === 1 || body.value === -1 || body.value === 0 ? body.value : null;
  if (!value && value !== 0) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const score = await castVote(user.id, String(body.commentId ?? ""), value);
    return NextResponse.json({ ok: true, score });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

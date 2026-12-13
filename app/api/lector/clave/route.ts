import { NextResponse } from "next/server";
import { savePassword } from "@/lib/comunidad";
import { readerFrom } from "@/lib/lector-request";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { current?: unknown; next?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const ok = await savePassword(user.id, String(body.current ?? ""), String(body.next ?? ""));
    if (!ok) return NextResponse.json({ ok: false, error: "La contraseña actual no coincide." }, { status: 401 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "La nueva contraseña necesita al menos 8 caracteres." }, { status: 400 });
  }
}

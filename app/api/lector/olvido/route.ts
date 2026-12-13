import { NextResponse } from "next/server";
import { askPasswordReset } from "@/lib/comunidad";
import { clientIp, sameSiteWrite } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return NextResponse.json({ ok: false }, { status: 403 });
  if (rateLimit(`olvido:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Demasiados intentos. Espera un momento." }, { status: 429 });
  }
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { username?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const state = await askPasswordReset(String(body.username ?? ""));
    if (state === "ausente") {
      return NextResponse.json({ ok: false, error: "No hay un usuario con ese nombre." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, state });
  } catch {
    return NextResponse.json(
      { ok: false, error: "El usuario lleva de 3 a 24 letras o números." },
      { status: 400 },
    );
  }
}

import { NextResponse } from "next/server";
import { enterAccount } from "@/lib/comunidad";
import { publicReader, readerResponse } from "@/lib/lector-request";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  if (rateLimit(`entrar:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Demasiados intentos. Espera un momento." }, { status: 429 });
  }
  const raw = await request.text();
  if (raw.length > 4000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { username?: unknown; password?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const user = await enterAccount(String(body.username ?? ""), String(body.password ?? ""));
  if (!user) {
    return NextResponse.json({ ok: false, error: "Usuario o contraseña incorrectos." }, { status: 401 });
  }
  return readerResponse(user.id, { ok: true, user: publicReader(user) });
}

import { NextResponse } from "next/server";
import { replacePassword } from "@/lib/comunidad";
import { publicReader, readerResponse } from "@/lib/lector-request";
import { clientIp, sameSiteWrite } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return NextResponse.json({ ok: false }, { status: 403 });
  if (rateLimit(`clave-nueva:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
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
  try {
    const user = await replacePassword(String(body.username ?? ""), String(body.password ?? ""));
    return readerResponse(user.id, { ok: true, user: publicReader(user) });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "espera") {
      return NextResponse.json(
        { ok: false, error: "La solicitud todavía se está procesando." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: false, error: "La contraseña nueva necesita al menos 8 caracteres." },
      { status: 400 },
    );
  }
}

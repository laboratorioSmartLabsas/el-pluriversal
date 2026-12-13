import { NextResponse } from "next/server";
import { createAccount } from "@/lib/comunidad";
import { publicReader, readerResponse } from "@/lib/lector-request";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  if (rateLimit(`cuenta:${clientIp(request)}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Demasiados intentos. Espera un momento." }, { status: 429 });
  }
  const body = await readBody(request);
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const user = await createAccount(String(body.username ?? ""), String(body.password ?? ""));
    return readerResponse(user.id, { ok: true, user: publicReader(user) });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "existe") {
      return NextResponse.json({ ok: false, error: "Ese usuario ya existe. Entra con tu contraseña." }, { status: 409 });
    }
    return NextResponse.json(
      { ok: false, error: "El usuario lleva de 3 a 24 letras o números, y la contraseña al menos 8." },
      { status: 400 },
    );
  }
}

async function readBody(request: Request) {
  const raw = await request.text();
  if (raw.length > 4000) return null;
  try {
    return JSON.parse(raw) as { username?: unknown; password?: unknown };
  } catch {
    return null;
  }
}

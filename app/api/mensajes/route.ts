import { NextResponse } from "next/server";
import { sendPaperMessage } from "@/lib/comunidad";
import { readerFrom } from "@/lib/lector-request";
import { clientIp, sameOrigin } from "@/lib/same-origin";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: false, error: "Crea un usuario para escribir." }, { status: 401 });
  if (rateLimit(`mensaje:${user.id}:${clientIp(request)}`, 40, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: "Vas muy rápido. Espera un momento." }, { status: 429 });
  }
  const raw = await request.text();
  if (raw.length > 8000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { to?: unknown; publicationId?: unknown; text?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    await sendPaperMessage({
      fromUserId: user.id,
      to: String(body.to ?? ""),
      publicationId: String(body.publicationId ?? ""),
      body: String(body.text ?? ""),
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "No se pudo enviar el mensaje." }, { status: 400 });
  }
}

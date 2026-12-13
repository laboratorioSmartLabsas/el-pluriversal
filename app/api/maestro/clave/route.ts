import { NextResponse } from "next/server";
import { allowPasswordReset } from "@/lib/comunidad";
import { maestroFrom } from "@/lib/lector-request";
import { sameSiteWrite } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return NextResponse.json({ ok: false }, { status: 403 });
  if (!(await maestroFrom(request))) return NextResponse.json({ ok: false }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 2000) return NextResponse.json({ ok: false }, { status: 413 });
  let body: { username?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ok = await allowPasswordReset(String(body.username ?? ""));
  if (!ok) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: true });
}

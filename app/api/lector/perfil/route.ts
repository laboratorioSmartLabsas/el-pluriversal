import { NextResponse } from "next/server";
import { saveProfile } from "@/lib/comunidad";
import { publicReader, readerFrom } from "@/lib/lector-request";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 80000) return NextResponse.json({ ok: false, error: "La foto es demasiado grande." }, { status: 413 });
  let body: { name?: unknown; bio?: unknown; photo?: unknown; privateNote?: unknown };
  try {
    body = JSON.parse(raw) as typeof body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  try {
    const saved = await saveProfile(user.id, {
      name: String(body.name ?? ""),
      bio: String(body.bio ?? ""),
      photo: String(body.photo ?? ""),
      privateNote: String(body.privateNote ?? ""),
    });
    return NextResponse.json({ ok: true, user: publicReader(saved) });
  } catch {
    return NextResponse.json({ ok: false, error: "La foto tiene que ser una imagen pequeña." }, { status: 400 });
  }
}

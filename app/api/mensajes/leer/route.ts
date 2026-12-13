import { NextResponse } from "next/server";
import { markMailbox } from "@/lib/comunidad";
import { readerFrom } from "@/lib/lector-request";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ ok: false }, { status: 403 });
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ ok: true });
  await markMailbox(user.id);
  return NextResponse.json({ ok: true });
}

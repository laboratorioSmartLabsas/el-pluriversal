import { NextResponse } from "next/server";
import {
  findReader,
  openReader,
  readerCookie,
  readerView,
  sealReader,
} from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";

export async function readerFrom(request: Request) {
  const id = await openReader(cookieValue(request, readerCookie.name));
  if (!id) return null;
  return findReader(id);
}

export async function maestroFrom(request: Request) {
  return openSession(cookieValue(request, sessionCookie.name));
}

export async function readerResponse(userId: string, body: unknown, status = 200) {
  const response = NextResponse.json(body, { status });
  response.cookies.set(readerCookie.name, await sealReader(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: readerCookie.maxAge,
  });
  return response;
}

export function clearReaderResponse() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(readerCookie.name, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export function publicReader(user: NonNullable<Awaited<ReturnType<typeof findReader>>>) {
  return readerView(user);
}

function cookieValue(request: Request, name: string) {
  const jar = request.headers.get("cookie") ?? "";
  const match = jar.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  if (!match) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

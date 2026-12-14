import { NextResponse } from "next/server";
import { searchArchive } from "@/lib/buscar";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const result = await searchArchive(query);
  return NextResponse.json(result);
}

import { everyPiece } from "@/lib/comunidad";
import { llmsText } from "@/lib/seo";

export async function GET() {
  const pieces = await everyPiece().catch(() => []);
  return new Response(llmsText(pieces), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}

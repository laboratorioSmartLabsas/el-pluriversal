import type { Metadata } from "next";
import Link from "next/link";
import { CastleBanners } from "@/components/castle-banners";
import { EnergyGate } from "@/components/energy-gate";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/agenda", "Agenda cultural");

export default function AgendaPage() {
  return (
    <article className="hold agenda-hall">
      <CastleBanners />
      <EnergyGate />
      <Link href="/" className="hold-back">
        Volver al inicio
      </Link>
    </article>
  );
}

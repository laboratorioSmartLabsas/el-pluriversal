import type { Metadata } from "next";
import { Suspense } from "react";
import { MaestroDesk } from "@/components/maestro-desk";

export const metadata: Metadata = {
  title: "Maestro",
  robots: { index: false, follow: false },
  alternates: { canonical: "/maestro" },
};

export default function MaestroPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo el cuarto…</p>}>
      <MaestroDesk />
    </Suspense>
  );
}

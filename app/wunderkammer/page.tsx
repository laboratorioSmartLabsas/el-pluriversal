import type { Metadata } from "next";
import { HeldSection } from "@/components/held-section";

export const metadata: Metadata = {
  title: "Wunderkammer",
};

export default function WunderkammerPage() {
  return (
    <HeldSection title="Wunderkammer" />
  );
}

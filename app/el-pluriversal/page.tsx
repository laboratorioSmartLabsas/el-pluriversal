import type { Metadata } from "next";
import { HeldSection } from "@/components/held-section";

export const metadata: Metadata = {
  title: "El Pluriversal",
};

export default function ElPluriversalPage() {
  return (
    <HeldSection title="El Pluriversal" />
  );
}

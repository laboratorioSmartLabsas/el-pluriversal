import type { Metadata } from "next";
import { HeldSection } from "@/components/held-section";

export const metadata: Metadata = {
  title: "Menú",
};

export default function MenuPage() {
  return (
    <HeldSection title="Menú" />
  );
}

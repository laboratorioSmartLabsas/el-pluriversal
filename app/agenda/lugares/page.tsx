import type { Metadata } from "next";
import { AgendaRoom } from "@/components/agenda-room";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/agenda/lugares", "Lugares");

export default function LugaresPage() {
  return <AgendaRoom empty="Todavía no hay lugares publicados." />;
}

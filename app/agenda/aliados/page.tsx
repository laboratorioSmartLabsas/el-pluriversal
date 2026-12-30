import type { Metadata } from "next";
import { AgendaRoom } from "@/components/agenda-room";
import { publicPage } from "@/lib/seo";

export const metadata: Metadata = publicPage("/agenda/aliados", "Aliados");

export default function AliadosPage() {
  return <AgendaRoom empty="Todavía no hay aliados publicados." />;
}

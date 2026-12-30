import Link from "next/link";
import { EnergyGate } from "@/components/energy-gate";

export function AgendaRoom({ empty }: { empty: string }) {
  return (
    <article className="hold">
      <p>{empty}</p>
      <EnergyGate />
      <Link href="/agenda" className="hold-back">
        Volver a la agenda
      </Link>
    </article>
  );
}

import Link from "next/link";
import { EnergyGate } from "@/components/energy-gate";

export function HeldSection({ title }: { title: string }) {
  return (
    <article className="hold">
      <p className="eyebrow">Sección en prensa</p>
      <h1>{title}</h1>
      <p>
        Esta sección todavía no circula. Por ahora el periódico abre en el
        manifiesto. Estamos juntando la energía.
      </p>
      <EnergyGate />
      <Link href="/" className="hold-back">
        Volver al inicio
      </Link>
    </article>
  );
}

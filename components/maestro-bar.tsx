import { cookies } from "next/headers";
import Link from "next/link";
import { openSession, sessionCookie } from "@/lib/maestro";
import { SECTIONS } from "@/lib/paper";

export async function MaestroBar() {
  const token = (await cookies()).get(sessionCookie.name)?.value;
  if (!(await openSession(token))) return null;

  return (
    <div className="maestro-bar">
      <p>Revisión del maestro. Esta pasada no entra al conteo.</p>
      <nav aria-label="Recorrido del maestro">
        <Link href="/">Inicio</Link>
        {SECTIONS.map((section) => (
          <Link key={section.href} href={section.href}>
            {section.label}
          </Link>
        ))}
        <Link href="/maestro">Estadísticas</Link>
      </nav>
    </div>
  );
}

import Link from "next/link";
import { PLURIVERSAL_INSTAGRAM } from "@/lib/paper";

export function SiteFooter() {

  return (
    <footer className="site-footer">
      <p className="footer-folio">03/12/2026 · Medellín · planeta Tierra</p>
      <p>
        Producido, dirigido y actuado por:{" "}
        <a
          className="footer-name"
          href={PLURIVERSAL_INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
        >
          El Pluriversal
        </a>
      </p>
      <p className="footer-map">
        <Link href="/mapa">Mapa del sitio</Link>
      </p>
    </footer>
  );
}

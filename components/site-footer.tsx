import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="footer-folio">03/12/2026 · Medellín · planeta Tierra</p>
      <p>
        Producido, dirigido y actuado por:{" "}
        <Link href="/" className="footer-name">
          El Pluriversal
        </Link>
      </p>
      <p className="footer-map">
        <Link href="/mapa">Mapa del sitio</Link>
      </p>
    </footer>
  );
}

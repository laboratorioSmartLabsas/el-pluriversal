import Link from "next/link";

export function SiteFooter() {

  return (
    <footer className="site-footer">
      <p className="footer-folio">03/12/2026 · Medellín · planeta Tierra</p>
      <p>
        Producido, dirigido y actuado por:{" "}
        <a
          className="footer-name"
          href="https://www.instagram.com/pluriversal?dmpr=MXE5NDhyN3hsdzNpMA%3D%3D&utm_source=qr"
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

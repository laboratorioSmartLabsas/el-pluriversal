"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountBar } from "@/components/account-bar";
import { BackMark } from "@/components/back-mark";
import { Mark } from "@/components/mark";
import { SECTIONS } from "@/lib/paper";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="brand-row">
        <BackMark />
        <Link href="/" className="brand" aria-label="Inicio, Periódico El Pluriversal">
          <Mark />
          <span className="brand-name">
            <span>Periódico</span>
            El Pluriversal
          </span>
        </Link>
      </div>
      <div className="header-side">
        <AccountBar />
        <nav className="site-nav" aria-label="Secciones">
          {SECTIONS.map((section) => {
            const active = pathname === section.href || pathname.startsWith(`${section.href}/`);
            return (
              <Link
                key={section.href}
                href={section.href}
                aria-current={active ? "page" : undefined}
                className={active ? "nav-link is-active" : "nav-link"}
              >
                {section.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function SiteHeaderFallback() {
  return (
    <header className="site-header">
      <div className="brand-row">
        <Link href="/" className="brand" aria-label="Inicio, Periódico El Pluriversal">
          <Mark />
          <span className="brand-name">
            <span>Periódico</span>
            El Pluriversal
          </span>
        </Link>
      </div>
      <div className="header-side">
        <nav className="site-nav" aria-label="Secciones">
          {SECTIONS.map((section) => (
            <Link key={section.href} href={section.href} className="nav-link">
              {section.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

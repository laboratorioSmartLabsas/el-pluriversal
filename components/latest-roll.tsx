"use client";

import Link from "next/link";
import { useState } from "react";

export type RollCard = {
  id: string;
  kicker: string;
  title: string;
  authorName: string;
  authorSlug: string;
  href: string;
  kind: "texto" | "autor";
};

export function LatestRoll({ items }: { items: RollCard[] }) {
  const [index, setIndex] = useState(0);
  if (items.length === 0) return null;
  const windowSize = Math.min(3, items.length);
  const shown = Array.from({ length: windowSize }, (_, offset) => items[(index + offset) % items.length]);
  const turn = (step: number) => setIndex((current) => (current + step + items.length) % items.length);

  return (
    <section className="latest" aria-labelledby="ultimas">
      <div className="latest-head">
        <h2 id="ultimas">Últimas Publicaciones</h2>
        {items.length > 1 ? (
          <div className="latest-controls">
            <button type="button" onClick={() => turn(-1)} aria-label="Desplazar a la izquierda">
              ←
            </button>
            <button type="button" onClick={() => turn(1)} aria-label="Desplazar a la derecha">
              →
            </button>
          </div>
        ) : null}
      </div>
      <ul className="latest-window">
        {shown.map((item) => (
          <li key={item.id}>
            <article className="latest-note">
              {item.kind === "autor" ? (
                <>
                  <strong>Nuevo Autor</strong>
                  <Link href={item.href} className="author-link">
                    {item.authorName}
                  </Link>
                </>
              ) : (
                <>
                  <span>{item.kicker}</span>
                  <strong>
                    <Link href={item.href}>{item.title}</Link>
                  </strong>
                  {item.authorSlug ? (
                    <Link href={`/autor/${item.authorSlug}`} className="author-link">
                      {item.authorName}
                    </Link>
                  ) : (
                    <span>{item.authorName}</span>
                  )}
                </>
              )}
              <Link href={item.href} className="latest-go">
                Ir a la publicación
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

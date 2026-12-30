"use client";

import { useEffect, useRef, useState } from "react";

const number = new Intl.NumberFormat("es-CO");

export function ScoreMark({
  value,
  publicationId,
  shares = 0,
}: {
  value: number;
  publicationId?: string;
  shares?: number;
}) {
  const [score, setScore] = useState(value);
  const seenShares = useRef(shares);

  useEffect(() => {
    setScore(value);
    seenShares.current = shares;
  }, [value, shares, publicationId]);

  useEffect(() => {
    if (!publicationId) return;
    const onShare = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; count: number }>).detail;
      if (detail?.id !== publicationId || typeof detail.count !== "number") return;
      const gained = detail.count - seenShares.current;
      if (gained <= 0) return;
      seenShares.current = detail.count;
      setScore((current) => current + gained * 3);
    };
    window.addEventListener("pv-compartido", onShare);
    return () => window.removeEventListener("pv-compartido", onShare);
  }, [publicationId]);

  return (
    <span className="score-mark" aria-label={`Khí, konteo historial de interacciones: ${number.format(score)}`}>
      <span>Khí</span>
      <strong>{number.format(score)}</strong>
    </span>
  );
}

"use client";

import { useEffect, useState } from "react";

const number = new Intl.NumberFormat("es-CO");

function show(value: number | null) {
  return value === null ? "—" : number.format(value);
}

export function PieceFigures({
  publicationId,
  visitors,
  favorites,
  shares,
}: {
  publicationId: string;
  visitors: number | null;
  favorites: number | null;
  shares: number | null;
}) {
  const [seen, setSeen] = useState(visitors);
  const [saved, setSaved] = useState(favorites);
  const [shared, setShared] = useState(shares);

  useEffect(() => {
    setSeen(visitors);
    setSaved(favorites);
    setShared(shares);
  }, [publicationId, visitors, favorites, shares]);

  useEffect(() => {
    const onFavorite = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; active: boolean }>).detail;
      if (detail?.id !== publicationId) return;
      setSaved((value) => (value === null ? value : Math.max(0, value + (detail.active ? 1 : -1))));
    };
    const onShare = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; count: number }>).detail;
      if (detail?.id !== publicationId || typeof detail.count !== "number") return;
      setShared((value) => (value === null ? detail.count : Math.max(value, detail.count)));
    };
    window.addEventListener("pv-favorito", onFavorite);
    window.addEventListener("pv-compartido", onShare);
    return () => {
      window.removeEventListener("pv-favorito", onFavorite);
      window.removeEventListener("pv-compartido", onShare);
    };
  }, [publicationId]);

  return (
    <ul className="piece-counts" aria-label="Cifras de esta publicación">
      <li>
        <span>Visitantes</span>
        <strong>{show(seen)}</strong>
      </li>
      <li>
        <span>Favoritos</span>
        <strong>{show(saved)}</strong>
      </li>
      <li>
        <span>Compartida</span>
        <strong>{show(shared)}</strong>
      </li>
    </ul>
  );
}

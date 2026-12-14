"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { talk } from "@/components/talk";

export function PieceTools({
  publicationId,
  title,
  favored,
  loggedIn,
}: {
  publicationId: string;
  title: string;
  favored: boolean;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(favored);
  const [note, setNote] = useState("");

  useEffect(() => {
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string; active: boolean }>).detail;
      if (detail?.id === publicationId) setSaved(detail.active);
    };
    window.addEventListener("pv-favorito", sync);
    return () => window.removeEventListener("pv-favorito", sync);
  }, [publicationId]);

  async function favorite() {
    if (!loggedIn) {
      setNote("Crea un usuario para guardar en favoritos.");
      return;
    }
    const result = await talk("/api/favoritos", { publicationId });
    if (!result.ok) {
      setNote(result.error);
      return;
    }
    const active = Boolean(result.data.active);
    setSaved(active);
    window.dispatchEvent(new CustomEvent("pv-favorito", { detail: { id: publicationId, active } }));
    setNote(active ? "Guardado en favoritos." : "Quitado de favoritos.");
    router.refresh();
  }

  async function countShare() {
    const result = await talk("/api/compartidos", { publicationId });
    if (!result.ok || typeof result.data.count !== "number") return;
    window.dispatchEvent(
      new CustomEvent("pv-compartido", { detail: { id: publicationId, count: result.data.count } }),
    );
  }

  function whatsapp() {
    const url = `${window.location.origin}/p/${publicationId}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, "_blank", "noopener,noreferrer");
    void countShare();
  }

  async function copyLink() {
    const url = `${window.location.origin}/p/${publicationId}`;
    try {
      await navigator.clipboard.writeText(url);
      setNote("Enlace copiado.");
    } catch {
      setNote(url);
    }
    void countShare();
  }

  return (
    <div className="piece-tools">
      <button type="button" onClick={() => void favorite()}>
        {saved ? "En favoritos" : "Guardar en favoritos"}
      </button>
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        Compartir
      </button>
      {open ? (
        <div className="share-panel">
          <button type="button" onClick={whatsapp}>
            Enviar por WhatsApp
          </button>
          <button type="button" onClick={() => void copyLink()}>
            Compartir enlace
          </button>
        </div>
      ) : null}
      {note ? <span>{note}</span> : null}
    </div>
  );
}

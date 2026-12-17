"use client";

import { useState } from "react";
import { talk } from "@/components/talk";

export function EventShare({ publicationId, title }: { publicationId: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  function page() {
    return `${window.location.origin}/p/${publicationId}`;
  }

  async function countShare() {
    const result = await talk("/api/compartidos", { publicationId });
    if (!result.ok || typeof result.data.count !== "number") return;
    window.dispatchEvent(
      new CustomEvent("pv-compartido", { detail: { id: publicationId, count: result.data.count } }),
    );
  }

  function whatsapp() {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${title} ${page()}`)}`,
      "_blank",
      "noopener,noreferrer",
    );
    void countShare();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(page());
      setNote("Enlace copiado.");
    } catch {
      setNote(page());
    }
    void countShare();
  }

  return (
    <div className="event-share">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        Compartir este evento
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

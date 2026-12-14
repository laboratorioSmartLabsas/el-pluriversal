"use client";

import { useState } from "react";

export function AuthorShare({ name, slug }: { name: string; slug: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");

  function page() {
    return `${window.location.origin}/autor/${slug}`;
  }

  function whatsapp() {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${name} ${page()}`)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function copyLink() {
    const url = page();
    try {
      await navigator.clipboard.writeText(url);
      setNote("Enlace copiado.");
    } catch {
      setNote(url);
    }
  }

  return (
    <div className="author-share">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        Compartir este autor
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

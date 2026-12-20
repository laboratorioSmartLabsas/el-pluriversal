"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { talk } from "@/components/talk";
import { AUTHORS } from "@/lib/autores";
import { LIBRARY, SUBSECTIONS } from "@/lib/paper";

export function Composer({
  section,
  agenda,
  subsection = "",
}: {
  section: string;
  agenda: boolean;
  subsection?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const opening = subsection || (section === "biblioteca" ? LIBRARY[0].slug : SUBSECTIONS[0].slug);
  const [note, setNote] = useState(opening);
  const classified = section === "el-pluriversal" && note === "clasificados";

  function loadImage(url: string) {
    return new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("imagen"));
      image.src = url;
    });
  }

  async function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setNotice("");
    setError("");
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      const max = 1200;
      const scale = Math.min(1, max / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("imagen");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let quality = 0.72;
      let data = canvas.toDataURL("image/jpeg", quality);
      while (data.length > 900_000 && quality > 0.42) {
        quality -= 0.08;
        data = canvas.toDataURL("image/jpeg", quality);
      }
      if (data.length > 1_200_000) {
        setError("Esa imagen no cabe en el aviso. Prueba con una más liviana.");
        return;
      }
      setNotice(data);
    } catch {
      setError("No se pudo leer esa imagen.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get("text") ?? "");
    if (classified && !text.trim() && !notice) {
      setError("El aviso necesita una imagen, un texto, o las dos.");
      return;
    }
    setPending(true);
    setError("");
    const result = await talk("/api/publicaciones", {
      section,
      title: String(data.get("title") ?? ""),
      text,
      authorName: String(data.get("authorName") ?? ""),
      authorSlug: String(data.get("authorSlug") ?? ""),
      when: String(data.get("when") ?? ""),
      place: String(data.get("place") ?? ""),
      subsection: String(data.get("subsection") ?? subsection),
      image: classified ? notice : "",
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    form.reset();
    setNotice("");
    router.refresh();
  }

  return (
    <form className="composer" onSubmit={(event) => void submit(event)}>
      <p>{agenda ? "Nuevo evento" : classified ? "Nuevo aviso" : "Nueva publicación"}</p>
      {section === "el-pluriversal" || section === "biblioteca" ? (
        <label>
          {section === "biblioteca" ? "Biblioteca" : "Nota"}
          <select
            name="subsection"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            required
          >
            {(section === "biblioteca" ? LIBRARY : SUBSECTIONS).map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Título
        <input name="title" required />
      </label>
      {agenda ? (
        <>
          <label>
            Cuándo
            <input name="when" />
          </label>
          <label>
            Dónde
            <input name="place" />
          </label>
        </>
      ) : null}
      <label>
        Autor
        <select
          name="authorSlug"
          required
          key={classified ? "aviso" : "texto"}
          defaultValue={classified ? "pluriversal" : AUTHORS[0].slug}
        >
          {AUTHORS.map((author) => (
            <option key={author.slug} value={author.slug}>
              {author.name}
            </option>
          ))}
        </select>
      </label>
      {classified ? (
        <label>
          Imagen
          <input name="image" type="file" accept="image/*" onChange={(event) => void chooseImage(event)} />
          {notice ? <img className="notice-preview" src={notice} alt="" /> : null}
        </label>
      ) : null}
      <label>
        Texto
        <textarea name="text" required={!classified} rows={6} placeholder={classified ? "Se puede dejar vacío si el aviso es solo la imagen." : undefined} />
      </label>
      {error ? <span>{error}</span> : null}
      <button type="submit" disabled={pending}>
        {pending ? "Publicando…" : agenda ? "Crear evento" : classified ? "Publicar aviso" : "Publicar"}
      </button>
    </form>
  );
}

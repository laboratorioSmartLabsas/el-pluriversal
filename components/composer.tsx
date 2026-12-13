"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setError("");
    const result = await talk("/api/publicaciones", {
      section,
      title: String(data.get("title") ?? ""),
      text: String(data.get("text") ?? ""),
      authorName: String(data.get("authorName") ?? ""),
      authorSlug: String(data.get("authorSlug") ?? ""),
      when: String(data.get("when") ?? ""),
      place: String(data.get("place") ?? ""),
      subsection: String(data.get("subsection") ?? subsection),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    form.reset();
    router.refresh();
  }

  return (
    <form className="composer" onSubmit={(event) => void submit(event)}>
      <p>{agenda ? "Nuevo evento" : "Nueva publicación"}</p>
      {section === "el-pluriversal" || section === "biblioteca" ? (
        <label>
          {section === "biblioteca" ? "Biblioteca" : "Nota"}
          <select
            name="subsection"
            defaultValue={subsection || (section === "biblioteca" ? LIBRARY[0].slug : SUBSECTIONS[0].slug)}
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
        <select name="authorSlug" required defaultValue={AUTHORS[0].slug}>
          {AUTHORS.map((author) => (
            <option key={author.slug} value={author.slug}>
              {author.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Texto
        <textarea name="text" required rows={6} />
      </label>
      {error ? <span>{error}</span> : null}
      <button type="submit" disabled={pending}>
        {pending ? "Publicando…" : agenda ? "Crear evento" : "Publicar"}
      </button>
    </form>
  );
}

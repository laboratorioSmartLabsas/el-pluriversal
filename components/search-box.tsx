"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import type { SearchResult } from "@/lib/buscar";

const empty: SearchResult = { authors: [], titles: [], texts: [] };

export function SearchBox({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const field = useId();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult>(empty);
  const [state, setState] = useState<"idle" | "busy" | "ready" | "error">("idle");

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) {
      setResult(empty);
      setState("idle");
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setState("busy");
      void fetch(`/api/buscar?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error("buscar");
          return response.json() as Promise<SearchResult>;
        })
        .then((data) => {
          setResult(data);
          setState("ready");
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setState("error");
        });
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const none =
    state === "ready" &&
    result.authors.length === 0 &&
    result.titles.length === 0 &&
    result.texts.length === 0;

  return (
    <>
      <button
        type="button"
        className={open ? "icon-button is-on" : "icon-button"}
        aria-label="Buscar"
        aria-expanded={open}
        aria-controls={field}
        onClick={onToggle}
      >
        <Glass />
      </button>
      {open ? (
        <div className="search-panel" role="search">
          <label htmlFor={field}>Buscar</label>
          <input
            id={field}
            value={query}
            autoFocus
            placeholder="Autor, título o fragmento"
            onChange={(event) => setQuery(event.target.value)}
          />
          <p>Primero los autores, luego los títulos y al final el interior de los textos.</p>
          {state === "busy" ? <span>Buscando…</span> : null}
          {state === "error" ? <span>No se pudo buscar. Intente de nuevo.</span> : null}
          {none ? <span>Nada coincide con esa búsqueda.</span> : null}
          <SearchGroup title="Autores" hits={result.authors.length}>
            {result.authors.map((author) => (
              <li key={author.slug}>
                <Link href={`/autor/${author.slug}`} className="search-author" onClick={onToggle}>
                  <img src={author.photo} alt="" />
                  <strong>{author.name}</strong>
                </Link>
              </li>
            ))}
          </SearchGroup>
          <SearchGroup title="Títulos" hits={result.titles.length}>
            {result.titles.map((piece) => (
              <li key={piece.id}>
                <Link href={`/p/${piece.id}`} onClick={onToggle}>
                  <strong>{piece.title}</strong>
                  <span>{piece.authorName}</span>
                  <em>{piece.excerpt}</em>
                </Link>
              </li>
            ))}
          </SearchGroup>
          <SearchGroup title="En el texto" hits={result.texts.length}>
            {result.texts.map((piece) => (
              <li key={piece.id}>
                <Link href={`/p/${piece.id}`} onClick={onToggle}>
                  <strong>{piece.title}</strong>
                  <span>{piece.authorName}</span>
                  <em>{piece.excerpt}</em>
                </Link>
              </li>
            ))}
          </SearchGroup>
        </div>
      ) : null}
    </>
  );
}

function SearchGroup({
  title,
  hits,
  children,
}: {
  title: string;
  hits: number;
  children: ReactNode;
}) {
  if (hits === 0) return null;
  return (
    <section>
      <p>{title}</p>
      <ul>{children}</ul>
    </section>
  );
}

function Glass() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="5.5" />
      <path d="M14.8 14.8 20 20" />
    </svg>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { talk } from "@/components/talk";

type Notice = { id: string; title: string; publicationId: string };
type Reader = { username: string; name: string; photo: string };

export function AccountBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<"avisos" | "perfil" | null>(null);
  const [mode, setMode] = useState<"crear" | "entrar">("crear");
  const [user, setUser] = useState<Reader | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [unread, setUnread] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let live = true;
    const load = () => {
      void fetch("/api/lector")
        .then((response) => response.json())
        .then((data: { user: Reader | null; notices: Notice[]; unread: number }) => {
          if (!live) return;
          setUser(data.user);
          setNotices(data.notices ?? []);
          setUnread(data.unread ?? 0);
        })
        .catch(() => undefined);
    };
    load();
    window.addEventListener("pv-cuenta", load);
    return () => {
      live = false;
      window.removeEventListener("pv-cuenta", load);
    };
  }, [pathname]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const result = await talk(mode === "crear" ? "/api/lector/crear" : "/api/lector/entrar", {
      username: String(form.get("username") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOpen(null);
    router.refresh();
    const fresh = await fetch("/api/lector").then((response) => response.json());
    setUser(fresh.user);
    setNotices(fresh.notices ?? []);
    setUnread(fresh.unread ?? 0);
  }

  async function leave() {
    await talk("/api/lector/salir", {});
    setUser(null);
    setNotices([]);
    setUnread(0);
    setOpen(null);
    router.refresh();
  }

  return (
    <div className="account-bar">
      <div className="account-pop">
        <button
          type="button"
          className="icon-button"
          aria-label="Notificaciones"
          aria-expanded={open === "avisos"}
          onClick={() => setOpen(open === "avisos" ? null : "avisos")}
        >
          <Bell />
          {notices.length > 0 ? <span className="icon-count">{notices.length}</span> : null}
        </button>
        {open === "avisos" ? (
          <div className="account-panel">
            <p>Notificaciones</p>
            {user && notices.length === 0 ? <span>No hay avisos pendientes.</span> : null}
            {!user ? <span>Crea un usuario para recibir avisos de lo nuevo.</span> : null}
            <ul>
              {notices.map((notice) => (
                <li key={notice.id}>
                  <Link href={`/p/${notice.publicationId}`} onClick={() => setOpen(null)}>
                    {notice.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <Link href="/mensajes" className="icon-button" aria-label="Mensajes">
        <Mail />
        {unread > 0 ? <span className="icon-count">{unread}</span> : null}
      </Link>
      <div className="account-pop">
        <button
          type="button"
          className="icon-button"
          aria-label="Perfil"
          aria-expanded={open === "perfil"}
          onClick={() => setOpen(open === "perfil" ? null : "perfil")}
        >
          {user?.photo ? <img src={user.photo} alt="" /> : <Person />}
        </button>
        {open === "perfil" ? (
          <div className="account-panel">
            {user ? (
              <>
                <p>{user.name}</p>
                <Link href="/perfil" onClick={() => setOpen(null)}>
                  Tu perfil
                </Link>
                <button type="button" onClick={() => void leave()}>
                  Salir
                </button>
              </>
            ) : (
              <>
                <div className="account-switch">
                  <button type="button" className={mode === "crear" ? "is-on" : ""} onClick={() => setMode("crear")}>
                    Crear usuario o suscribirse
                  </button>
                  <button type="button" className={mode === "entrar" ? "is-on" : ""} onClick={() => setMode("entrar")}>
                    Entrar
                  </button>
                </div>
                <span>
                  {mode === "crear"
                    ? "Suscribirse crea usuario y contraseña, y activa las notificaciones."
                    : "Entra con el usuario que ya creaste."}
                </span>
                <form onSubmit={(event) => void submit(event)}>
                  <label>
                    Usuario
                    <input name="username" autoComplete="username" required />
                  </label>
                  <label>
                    Contraseña
                    <input name="password" type="password" autoComplete={mode === "crear" ? "new-password" : "current-password"} required />
                  </label>
                  {error ? <strong>{error}</strong> : null}
                  <button type="submit" disabled={pending}>
                    {pending ? "Un momento…" : mode === "crear" ? "Crear usuario" : "Entrar"}
                  </button>
                </form>
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Bell() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5a4.5 4.5 0 0 1 4.5 4.5v2.2c0 .8.3 1.6.8 2.2l1.2 1.4H5.5l1.2-1.4c.5-.6.8-1.4.8-2.2V8A4.5 4.5 0 0 1 12 3.5Z" />
      <path d="M10 18.2a2 2 0 0 0 4 0" />
    </svg>
  );
}

function Mail() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" />
      <path d="M4 6.5 12 13l8-6.5" />
    </svg>
  );
}

function Person() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M5.5 19.5c1.2-3 3.4-4.5 6.5-4.5s5.3 1.5 6.5 4.5" />
    </svg>
  );
}

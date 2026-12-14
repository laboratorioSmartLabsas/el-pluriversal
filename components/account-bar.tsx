"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { SearchBox } from "@/components/search-box";
import { talk } from "@/components/talk";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

type Notice = { id: string; title: string; publicationId: string };
type Reader = { username: string; name: string; photo: string };

export function AccountBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<"buscar" | "avisos" | "perfil" | null>(null);
  const [mode, setMode] = useState<"crear" | "entrar" | "olvidar" | "nueva">("crear");
  const [resetUser, setResetUser] = useState("");
  const [waiting, setWaiting] = useState(false);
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
    setOpen(null);
    load();
    window.addEventListener("pv-cuenta", load);
    return () => {
      live = false;
      window.removeEventListener("pv-cuenta", load);
    };
  }, [pathname]);

  async function refreshAccount() {
    setOpen(null);
    router.refresh();
    const fresh = await fetch("/api/lector").then((response) => response.json());
    setUser(fresh.user);
    setNotices(fresh.notices ?? []);
    setUnread(fresh.unread ?? 0);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    if (mode === "olvidar") {
      const username = String(form.get("username") ?? "");
      const result = await talk("/api/lector/olvido", { username });
      setPending(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const state = (result.data as { state?: string }).state;
      if (state === "lista") {
        setResetUser(username.trim().toLowerCase());
        setMode("nueva");
        return;
      }
      setWaiting(true);
      return;
    }
    if (mode === "nueva") {
      const password = String(form.get("password") ?? "");
      const again = String(form.get("again") ?? "");
      if (password !== again) {
        setPending(false);
        setError("Las dos contraseñas no coinciden.");
        return;
      }
      const result = await talk("/api/lector/clave-nueva", { username: resetUser, password });
      setPending(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMode("entrar");
      setResetUser("");
      await refreshAccount();
      return;
    }
    const result = await talk(mode === "crear" ? "/api/lector/crear" : "/api/lector/entrar", {
      username: String(form.get("username") ?? ""),
      password: String(form.get("password") ?? ""),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    await refreshAccount();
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
      <SearchBox
        key={pathname}
        open={open === "buscar"}
        onToggle={() => setOpen(open === "buscar" ? null : "buscar")}
      />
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
                  <button
                    type="button"
                    className={mode === "crear" ? "is-on" : ""}
                    onClick={() => {
                      setMode("crear");
                      setError("");
                    }}
                  >
                    Crear usuario o suscribirse
                  </button>
                  <button
                    type="button"
                    className={mode === "entrar" || mode === "olvidar" || mode === "nueva" ? "is-on" : ""}
                    onClick={() => {
                      setMode("entrar");
                      setError("");
                    }}
                  >
                    Entrar
                  </button>
                </div>
                <span>
                  {mode === "crear"
                    ? "Al crear el usuario, usted elige su contraseña. Eso activa las notificaciones."
                    : mode === "olvidar"
                      ? "Escriba su usuario. El maestro procesa la solicitud y luego usted crea una contraseña nueva."
                      : mode === "nueva"
                        ? "La solicitud ya fue procesada. Cree una contraseña nueva."
                        : "Entra con el usuario que ya creaste."}
                </span>
                <form onSubmit={(event) => void submit(event)}>
                  {mode === "nueva" ? (
                    <span>Usuario: {resetUser}</span>
                  ) : (
                    <label>
                      Usuario
                      <input name="username" autoComplete="username" required />
                    </label>
                  )}
                  {mode === "olvidar" ? null : (
                    <label>
                      {mode === "nueva" ? "Contraseña nueva" : "Contraseña"}
                      <input
                        name="password"
                        type="password"
                        autoComplete={mode === "entrar" ? "current-password" : "new-password"}
                        minLength={mode === "crear" || mode === "nueva" ? 8 : undefined}
                        required
                      />
                    </label>
                  )}
                  {mode === "nueva" ? (
                    <label>
                      Repita la contraseña
                      <input name="again" type="password" autoComplete="new-password" minLength={8} required />
                    </label>
                  ) : null}
                  {error ? <strong>{error}</strong> : null}
                  <button type="submit" disabled={pending}>
                    {pending
                      ? "Un momento…"
                      : mode === "crear"
                        ? "Crear usuario"
                        : mode === "olvidar"
                          ? "Enviar solicitud"
                          : mode === "nueva"
                            ? "Crear nueva contraseña"
                            : "Entrar"}
                  </button>
                </form>
                {mode === "entrar" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("olvidar");
                      setError("");
                    }}
                  >
                    No recuerdo mi contraseña
                  </button>
                ) : null}
                {mode === "olvidar" || mode === "nueva" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("entrar");
                      setError("");
                    }}
                  >
                    Volver a entrar
                  </button>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </div>
      <Dialog open={waiting} onOpenChange={setWaiting}>
        <DialogContent className="wait-dialog" showCloseButton={false}>
          <DialogTitle>Solicitud de contraseña</DialogTitle>
          <DialogDescription className="dialog-copy">
            Espere mientras se procesa su solicitud. Cuando esté lista, vuelva a No recuerdo mi
            contraseña para crear una nueva.
          </DialogDescription>
          <button type="button" className="wait-close" onClick={() => setWaiting(false)}>
            Entendido
          </button>
        </DialogContent>
      </Dialog>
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

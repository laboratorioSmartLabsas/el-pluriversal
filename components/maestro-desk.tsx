import { cookies } from "next/headers";
import { MaestroActions, MaestroLogin } from "@/components/maestro-login";
import { ResetQueue } from "@/components/reset-queue";
import { enrolledReaders, paperInbox, passwordResets, privateNotes } from "@/lib/comunidad";
import { openSession, sessionCookie } from "@/lib/maestro";
import { readStats, type Visit } from "@/lib/visitas";

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDuration(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${seconds} s`;
  return `${seconds} s`;
}

function pageName(path: string) {
  if (path === "/") return "Inicio";
  if (path === "/el-pluriversal") return "El Pluriversal";
  if (path.startsWith("/el-pluriversal/")) return "El Pluriversal";
  if (path === "/menu" || path.startsWith("/menu/")) return "Biblioteca";
  if (path.startsWith("/autor/")) return "Autor";
  if (path === "/wunderkammer") return "Wunderkammer";
  if (path === "/agenda" || path.startsWith("/agenda/")) return "Agenda cultural";
  if (path.startsWith("/p/")) return "Publicación";
  return path;
}

export async function MaestroDesk() {
  const token = (await cookies()).get(sessionCookie.name)?.value;
  const open = await openSession(token);
  if (!open) return <MaestroLogin />;

  const stats = await readStats();
  const notes = await privateNotes();
  const letters = await paperInbox();
  const resets = await passwordResets();
  const readers = await enrolledReaders();

  return (
    <section className="maestro-desk">
      <p className="eyebrow">Maestro</p>
      <h1>Estadísticas</h1>
      <p className="maestro-note">
        Arriba están el inicio y las tres secciones, como las ve un visitante.
        Esta revisión no entra en el conteo. Pasar de una sección a un texto,
        o de un texto a otro, sigue siendo la misma visita: una sola hora de
        llegada y el tiempo completo del recorrido.
      </p>
      {stats.shared ? (
        <p className="maestro-note">
          El historial es del sistema: se guarda en GitHub y Railway lo lee de
          ahí. No queda en el celular ni en el equipo de quien visita.
        </p>
      ) : (
        <p className="maestro-note">
          Este servidor todavía guarda el historial en su disco. Para que lo
          comparta todo el sistema, en Railway crea la variable
          VISITAS_GITHUB_TOKEN con un token de GitHub que pueda escribir en el
          repositorio.
        </p>
      )}
      {stats.error ? (
        <p className="maestro-error">
          No se pudo sincronizar el historial con GitHub. {stats.error}
        </p>
      ) : null}
      <MaestroActions />
      <div className="stat-grid">
        <article>
          <p>Visitantes</p>
          <strong>{stats.visitors}</strong>
        </article>
        <article>
          <p>Tiempo promedio de visita</p>
          <strong>{stats.visitors === 0 ? "—" : formatDuration(stats.average)}</strong>
        </article>
        <article>
          <p>Tiempo total de las visitas</p>
          <strong>{stats.visitors === 0 ? "—" : formatDuration(stats.total)}</strong>
        </article>
      </div>
      <h2>Historial de retención</h2>
      {stats.history.length === 0 ? (
        <p className="maestro-empty">Todavía no hay visitas medidas.</p>
      ) : (
        <div className="retention-wrap">
          <table className="retention">
            <thead>
              <tr>
                <th>Llegada</th>
                <th>Tiempo en el periódico</th>
                <th>Entró por</th>
              </tr>
            </thead>
            <tbody>
              {stats.history.map((visit, index) => (
                <HistoryRow key={`${visit.id}-${index}`} visit={visit} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <h2>Mensajes al periódico</h2>
      {letters.length === 0 ? (
        <p className="maestro-empty">Nadie ha escrito todavía.</p>
      ) : (
        <ul className="mail-list">
          {letters.map((letter) => (
            <li key={letter.id}>
              <strong>
                {letter.fromName} → {letter.to === "autor" ? "el autor" : "el periódico"}
              </strong>
              <p>{letter.body}</p>
            </li>
          ))}
        </ul>
      )}
      <h2>Usuarios inscritos</h2>
      {readers.length === 0 ? (
        <p className="maestro-empty">Todavía no hay usuarios inscritos.</p>
      ) : (
        <ul className="mail-list">
          {readers.map((reader) => (
            <li key={reader.username}>
              <strong>{reader.username}</strong>
              <span>Inscrito el {clock.format(reader.createdAt)}</span>
              {reader.name ? <span>{reader.name}</span> : null}
              {reader.bio ? <p>{reader.bio}</p> : null}
            </li>
          ))}
        </ul>
      )}
      <h2>Solicitudes de contraseña</h2>
      <ResetQueue
        items={resets.flatMap((item) =>
          item.status === "espera" || item.status === "lista"
            ? [{ username: item.username, when: clock.format(item.createdAt), status: item.status }]
            : [],
        )}
      />
      <h2>Notas privadas</h2>
      {notes.length === 0 ? (
        <p className="maestro-empty">Nadie ha dejado una nota fuera del perfil público.</p>
      ) : (
        <ul className="mail-list">
          {notes.map((note) => (
            <li key={note.username}>
              <strong>{note.name}</strong>
              <p>{note.privateNote}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function HistoryRow({ visit }: { visit: Visit }) {
  return (
    <tr>
      <td>{clock.format(visit.startedAt)}</td>
      <td>{formatDuration(visit.durationMs)}</td>
      <td>{pageName(visit.path)}</td>
    </tr>
  );
}

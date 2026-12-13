"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { talk } from "@/components/talk";

export type DebateComment = {
  id: string;
  parentId: string;
  body: string;
  createdAt: number;
  userId: string;
  authorName: string;
  authorPhoto: string;
  score: number;
  mine: number;
};

export function Debate({
  publicationId,
  comments,
  loggedIn,
}: {
  publicationId: string;
  comments: DebateComment[];
  loggedIn: boolean;
}) {
  return (
    <section className="debate" id="debate">
      <h2>Debate</h2>
      <p>Deja aquí tus comentarios.</p>
      <CommentForm publicationId={publicationId} parentId="" loggedIn={loggedIn} label="Deja aquí tus comentarios" />
      <DirectWrite publicationId={publicationId} loggedIn={loggedIn} />
      <div className="debate-list">
        {comments.filter((comment) => !comment.parentId).map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            replies={comments.filter((item) => item.parentId === comment.id)}
            publicationId={publicationId}
            loggedIn={loggedIn}
          />
        ))}
      </div>
    </section>
  );
}

function CommentCard({
  comment,
  replies,
  publicationId,
  loggedIn,
}: {
  comment: DebateComment;
  replies: DebateComment[];
  publicationId: string;
  loggedIn: boolean;
}) {
  const [reply, setReply] = useState(false);
  const [direct, setDirect] = useState(false);
  return (
    <article className="comment">
      <CommentBody comment={comment} />
      <div className="comment-actions">
        <Vote comment={comment} />
        <button type="button" onClick={() => setReply((value) => !value)}>
          Responder
        </button>
        <button type="button" onClick={() => setDirect((value) => !value)}>
          Mensaje directo
        </button>
      </div>
      {reply ? (
        <CommentForm publicationId={publicationId} parentId={comment.id} loggedIn={loggedIn} label="Tu respuesta" />
      ) : null}
      {direct ? <MessageForm to={comment.userId} publicationId={publicationId} loggedIn={loggedIn} /> : null}
      {replies.map((replyItem) => (
        <ReplyCard
          key={replyItem.id}
          comment={replyItem}
          threadId={comment.id}
          publicationId={publicationId}
          loggedIn={loggedIn}
        />
      ))}
    </article>
  );
}

function ReplyCard({
  comment,
  threadId,
  publicationId,
  loggedIn,
}: {
  comment: DebateComment;
  threadId: string;
  publicationId: string;
  loggedIn: boolean;
}) {
  const [reply, setReply] = useState(false);
  const [direct, setDirect] = useState(false);
  return (
    <div className="comment reply">
      <CommentBody comment={comment} />
      <div className="comment-actions">
        <Vote comment={comment} />
        <button type="button" onClick={() => setReply((value) => !value)}>
          Responder
        </button>
        <button type="button" onClick={() => setDirect((value) => !value)}>
          Mensaje directo
        </button>
      </div>
      {reply ? (
        <CommentForm publicationId={publicationId} parentId={threadId} loggedIn={loggedIn} label="Tu respuesta" />
      ) : null}
      {direct ? <MessageForm to={comment.userId} publicationId={publicationId} loggedIn={loggedIn} /> : null}
    </div>
  );
}

function CommentBody({ comment }: { comment: DebateComment }) {
  return (
    <header>
      {comment.authorPhoto ? <img src={comment.authorPhoto} alt="" /> : <span aria-hidden="true">{comment.authorName.slice(0, 1).toUpperCase()}</span>}
      <strong>{comment.authorName}</strong>
      <p>{comment.body}</p>
    </header>
  );
}

function Vote({ comment }: { comment: DebateComment }) {
  const router = useRouter();
  const [score, setScore] = useState(comment.score);
  const [mine, setMine] = useState(comment.mine);
  const [error, setError] = useState("");

  async function vote(value: 1 | -1) {
    const next = mine === value ? 0 : value;
    const result = await talk("/api/votos", { commentId: comment.id, value: next });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMine(next);
    setScore(score + (next - mine));
    setError("");
    router.refresh();
  }

  const tone = score > 0 ? "plus" : score < 0 ? "minus" : "zero";
  return (
    <div className="tally">
      <button type="button" aria-label="Más" className={mine === 1 ? "is-on" : ""} onClick={() => void vote(1)}>
        +
      </button>
      <strong className={tone}>{score}</strong>
      <button type="button" aria-label="Menos" className={mine === -1 ? "is-on" : ""} onClick={() => void vote(-1)}>
        −
      </button>
      {error ? <span>{error}</span> : null}
    </div>
  );
}

function CommentForm({
  publicationId,
  parentId,
  loggedIn,
  label,
}: {
  publicationId: string;
  parentId: string;
  loggedIn: boolean;
  label: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!loggedIn) {
      setError("Crea un usuario para comentar.");
      return;
    }
    const form = event.currentTarget;
    const text = String(new FormData(form).get("text") ?? "");
    setPending(true);
    const result = await talk("/api/comentarios", { publicationId, parentId, text });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    form.reset();
    setError("");
    router.refresh();
  }

  return (
    <form className="debate-form" onSubmit={(event) => void submit(event)}>
      <label>
        {label}
        <textarea name="text" required rows={3} placeholder="Deja aquí tus comentarios" />
      </label>
      {error ? <span>{error}</span> : null}
      <button type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Publicar comentario"}
      </button>
    </form>
  );
}

function DirectWrite({ publicationId, loggedIn }: { publicationId: string; loggedIn: boolean }) {
  const [target, setTarget] = useState<"autor" | "periodico" | null>(null);
  return (
    <div className="direct-write">
      <button type="button" onClick={() => setTarget(target === "autor" ? null : "autor")}>
        Escribir al autor
      </button>
      <button type="button" onClick={() => setTarget(target === "periodico" ? null : "periodico")}>
        Escribir al periódico
      </button>
      {target ? (
        <MessageForm
          to={target}
          publicationId={publicationId}
          loggedIn={loggedIn}
          label={target === "autor" ? "Mensaje al autor" : "Mensaje al periódico"}
        />
      ) : null}
    </div>
  );
}

function MessageForm({
  to,
  publicationId,
  loggedIn,
  label = "Mensaje directo",
}: {
  to: string;
  publicationId: string;
  loggedIn: boolean;
  label?: string;
}) {
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!loggedIn) {
      setError("Crea un usuario para escribir.");
      return;
    }
    const form = event.currentTarget;
    const text = String(new FormData(form).get("text") ?? "");
    setPending(true);
    const result = await talk("/api/mensajes", { to, publicationId, text });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    form.reset();
    setError("");
    setSent(true);
  }

  return (
    <form className="debate-form" onSubmit={(event) => void submit(event)}>
      <label>
        {label}
        <textarea name="text" required rows={3} />
      </label>
      {error ? <span>{error}</span> : null}
      {sent ? <span>Mensaje enviado.</span> : null}
      <button type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Enviar"}
      </button>
    </form>
  );
}

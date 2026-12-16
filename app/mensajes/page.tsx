import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { OpenMail } from "@/components/open-mail";
import { mailbox, openReader, readerCookie } from "@/lib/comunidad";

export const metadata: Metadata = {
  title: "Mensajes",
  robots: { index: false, follow: false },
  alternates: { canonical: "/mensajes" },
};

const clock = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  dateStyle: "medium",
  timeStyle: "short",
});

export default function MessagesPage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo los mensajes…</p>}>
      <Messages />
    </Suspense>
  );
}

async function Messages() {
  const userId = await openReader((await cookies()).get(readerCookie.name)?.value);
  if (!userId) {
    return (
      <article className="hold">
        <h1>Mensajes</h1>
        <p>Crea un usuario para escribir y recibir mensajes.</p>
      </article>
    );
  }
  const items = await mailbox(userId);
  const received = items.filter((item) => item.to === userId);
  const sent = items.filter((item) => item.fromUserId === userId);
  return (
    <article className="hold">
      <OpenMail />
      <p className="eyebrow">Correo</p>
      <h1>Mensajes</h1>
      <h2>Recibidos</h2>
      <MessageList items={received} empty="Nadie te ha escrito todavía." />
      <h2>Enviados</h2>
      <MessageList items={sent} empty="Todavía no envías mensajes." />
      <Link href="/" className="hold-back">
        Volver al inicio
      </Link>
    </article>
  );
}

function MessageList({
  items,
  empty,
}: {
  items: { id: string; body: string; createdAt: number; fromName: string; toName: string; publicationId: string }[];
  empty: string;
}) {
  if (items.length === 0) return <p>{empty}</p>;
  return (
    <ul className="mail-list">
      {items.map((item) => (
        <li key={item.id}>
          <strong>
            {item.fromName} → {item.toName}
          </strong>
          <span>{clock.format(item.createdAt)}</span>
          <p>{item.body}</p>
          {item.publicationId ? <Link href={`/p/${item.publicationId}`}>Ver la publicación</Link> : null}
        </li>
      ))}
    </ul>
  );
}

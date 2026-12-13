"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { talk } from "@/components/talk";

export function ResetQueue({
  items,
}: {
  items: { username: string; when: string; status: "espera" | "lista" }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function allow(username: string) {
    setBusy(username);
    await talk("/api/maestro/clave", { username });
    setBusy("");
    router.refresh();
  }

  if (items.length === 0) {
    return <p className="maestro-empty">No hay solicitudes de contraseña.</p>;
  }

  return (
    <ul className="mail-list">
      {items.map((item) => (
        <li key={item.username}>
          <strong>{item.username}</strong>
          <span>{item.when}</span>
          {item.status === "espera" ? (
            <button type="button" disabled={busy === item.username} onClick={() => void allow(item.username)}>
              {busy === item.username ? "Procesando…" : "Resetear contraseña"}
            </button>
          ) : (
            <span>Puede crear una nueva contraseña.</span>
          )}
        </li>
      ))}
    </ul>
  );
}

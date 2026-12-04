"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function MaestroLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const response = await fetch("/api/maestro/ingreso", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        user: String(form.get("user") ?? ""),
        password: String(form.get("password") ?? ""),
      }),
    });
    setPending(false);
    if (!response.ok) {
      setError(
        response.status === 429
          ? "Demasiados intentos. Espera un momento."
          : "Usuario o contraseña incorrectos.",
      );
      return;
    }
    const visitId = sessionStorage.getItem("pv_visita");
    sessionStorage.removeItem("pv_visita");
    sessionStorage.removeItem("pv_inicio");
    sessionStorage.removeItem("pv_oculto");
    if (visitId) {
      await fetch("/api/visitas/olvidar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ visitId }),
      });
    }
    router.refresh();
  }

  return (
    <form className="maestro-form" onSubmit={onSubmit}>
      <p className="eyebrow">Cuarto cerrado</p>
      <h1>Maestro</h1>
      <p className="maestro-note">
        Entra por esta página. La revisión del maestro no se anota como visita.
      </p>
      <label htmlFor="maestro-user">Usuario</label>
      <Input
        id="maestro-user"
        name="user"
        autoComplete="username"
        required
        className="maestro-field"
      />
      <label htmlFor="maestro-pass">Contraseña</label>
      <Input
        id="maestro-pass"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className="maestro-field"
      />
      {error ? <p className="maestro-error">{error}</p> : null}
      <Button type="submit" className="choice choice-yes" disabled={pending}>
        {pending ? "Abriendo…" : "Entrar"}
      </Button>
    </form>
  );
}

export function MaestroActions() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <div className="maestro-actions">
      <Button type="button" className="hold-button" onClick={() => router.refresh()}>
        Actualizar
      </Button>
      <Button
        type="button"
        className="choice choice-no"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          await fetch("/api/maestro/salir", { method: "POST" });
          router.refresh();
        }}
      >
        Salir
      </Button>
    </div>
  );
}

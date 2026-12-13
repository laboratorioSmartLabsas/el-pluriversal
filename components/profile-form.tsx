"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { talk } from "@/components/talk";

export function ProfileForm({
  name,
  bio,
  photo,
  privateNote,
}: {
  name: string;
  bio: string;
  photo: string;
  privateNote: string;
}) {
  const [portrait, setPortrait] = useState(photo);
  const [profileNote, setProfileNote] = useState("");
  const [passwordNote, setPasswordNote] = useState("");
  const [pending, setPending] = useState(false);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 128;
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) return;
      const scale = Math.max(size / image.width, size / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      setPortrait(canvas.toDataURL("image/jpeg", 0.72));
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    const result = await talk("/api/lector/perfil", {
      name: String(data.get("name") ?? ""),
      bio: String(data.get("bio") ?? ""),
      privateNote: String(data.get("privateNote") ?? ""),
      photo: portrait,
    });
    setPending(false);
    setProfileNote(result.ok ? "Perfil guardado." : result.error);
    setPasswordNote("");
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    const result = await talk("/api/lector/clave", {
      current: String(data.get("current") ?? ""),
      next: String(data.get("next") ?? ""),
    });
    setPending(false);
    setPasswordNote(result.ok ? "Contraseña cambiada." : result.error);
    setProfileNote("");
    if (result.ok) event.currentTarget.reset();
  }

  return (
    <div className="profile-forms">
      <form onSubmit={(event) => void save(event)}>
        <p>Datos públicos</p>
        <div className="portrait">
          {portrait ? <img src={portrait} alt="" /> : <span>Foto</span>}
          <label className="file-pick">
            {portrait ? "Cambiar foto" : "Elegir foto"}
            <input type="file" accept="image/*" onChange={choosePhoto} />
          </label>
        </div>
        <label>
          Nombre
          <input name="name" defaultValue={name} />
        </label>
        <label>
          Descripción
          <textarea name="bio" defaultValue={bio} rows={4} />
        </label>
        <label>
          Para el Pluriversal, fuera del perfil público
          <textarea name="privateNote" defaultValue={privateNote} rows={4} />
        </label>
        <button type="submit" disabled={pending}>
          Guardar perfil
        </button>
        {profileNote ? <span className="form-note">{profileNote}</span> : null}
      </form>
      <form onSubmit={(event) => void changePassword(event)}>
        <p>Cambiar contraseña</p>
        <label>
          Contraseña actual
          <input name="current" type="password" autoComplete="current-password" required />
        </label>
        <label>
          Contraseña nueva
          <input name="next" type="password" autoComplete="new-password" required />
        </label>
        <button type="submit" disabled={pending}>
          Cambiar contraseña
        </button>
        {passwordNote ? <span className="form-note">{passwordNote}</span> : null}
      </form>
    </div>
  );
}

import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { PieceStack } from "@/components/piece-sheet";
import { ProfileForm } from "@/components/profile-form";
import { favoritesOf, findReader, openReader, readerCookie } from "@/lib/comunidad";

export const metadata: Metadata = {
  title: "Perfil",
  robots: { index: false, follow: false },
  alternates: { canonical: "/perfil" },
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="maestro-empty">Abriendo el perfil…</p>}>
      <Profile />
    </Suspense>
  );
}

async function Profile() {
  const userId = await openReader((await cookies()).get(readerCookie.name)?.value);
  const user = userId ? await findReader(userId) : null;
  if (!user) {
    return (
      <article className="hold">
        <h1>Perfil</h1>
        <p>Crea un usuario desde el icono de la esquina superior derecha.</p>
      </article>
    );
  }
  const favorites = await favoritesOf(user.id);
  return (
    <article className="hold">
      <p className="eyebrow">Lector</p>
      <h1>{user.name.trim() || user.username}</h1>
      <ProfileForm name={user.name} bio={user.bio} photo={user.photo} privateNote={user.privateNote} />
      <h2>Favoritos</h2>
      {favorites.length === 0 ? (
        <p>Todavía no guardas publicaciones.</p>
      ) : (
        <PieceStack pieces={favorites} />
      )}
    </article>
  );
}

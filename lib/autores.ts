export const AUTHORS = [
  {
    slug: "inocencio-chinca",
    name: "Inocencio Chinca",
    photo: "/autores/inocencio-chinca.jpg",
    bio: "Nacido y muerto en cada batalla de la historia, gato cuántico de piel Sikuani que no está ni vivo ni muerto pero es infinito a nivel sub atómico, héroe nivel sapere aude y maestro de la digna rabia. Máximo exponente del animal que hace al hombre.",
    createdAt: Date.UTC(2026, 11, 13, 14, 20, 0),
  },
  {
    slug: "pluriversal",
    name: "Pluriversal",
    photo: "/autores/pluriversal.jpg",
    bio: "Un ser que somos todos y de diferentes naturalezas, contenedor del multiverso entero, padre adoptivo de toda la descendencia de los primeros hombres. Artesano, Artista, Hombre animal, Psiconauta, guerrero e investigador nivel: Retroceder nunca, rendirse jamás. Amante y soñador de tiempo completo.",
    createdAt: Date.UTC(2026, 11, 13, 14, 21, 0),
  },
] as const;

export type Author = (typeof AUTHORS)[number];

export function authorBySlug(slug: string) {
  return AUTHORS.find((author) => author.slug === slug) ?? null;
}

export function authorByName(name: string) {
  const clean = name.trim().toLocaleLowerCase("es");
  return AUTHORS.find((author) => author.name.toLocaleLowerCase("es") === clean) ?? null;
}

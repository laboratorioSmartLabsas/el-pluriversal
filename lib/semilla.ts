export const SEED_PIECES = [
  {
    id: "pieza-001",
    section: "wunderkammer",
    title: "001",
    body: `Nuestro mundo:
mezcla secreta de la materia,
se entiende
y no se entiende así.

En ocasiones
la mirada en las flores de silicio
reconoce mucho más
que la perfección misma.`,
    authorName: "Inocencio Chinca",
    authorSlug: "inocencio-chinca",
    when: "",
    place: "",
    subsection: "",
    source: "Poesía de cartera",
    sourceYear: "2027",
    createdAt: Date.UTC(2026, 11, 13, 14, 22, 0),
    updatedAt: Date.UTC(2026, 11, 13, 14, 22, 0),
  },
  {
    id: "informe-alfa-centauri",
    section: "el-pluriversal",
    title: "Informe Alfa Centauri",
    body: `Informe 001-131206
Se informa que en la madrugada del 2 de diciembre de 2026 se realizó bajo el nombre secreto de “Alfa Centauri” el primer consejo de seguridad multiversal en el que se tomó la decisión de nombrar a:
Sargento, Inocencio Chinca, Alias: Centauro, Reclutado el 28 de julio de 1819 tras tres días de análisis de caso, nombrado Héroe nivel Sapere aude. Origen Sikuani. Incorporado el 21 de noviembre de 2019.
Para dirigir todas las operaciones de inteligencia en el frente, y reportar sin escatimar en detalles cada acontecimiento que deba ser sabido.
Se le otorga la Digna Rabia como elemento sagrado para su uso a indiscreción y se le autoriza a hacer uso de la fuerza letal en cada uno de sus reportes.

Informado por: El pluriversal`,
    authorName: "Pluriversal",
    authorSlug: "pluriversal",
    when: "",
    place: "",
    subsection: "informes-desde-el-frente",
    createdAt: Date.UTC(2026, 11, 13, 14, 23, 0),
    updatedAt: Date.UTC(2026, 11, 13, 14, 23, 0),
  },
] as const;

export function firstWords(text: string, count = 16) {
  return text.trim().split(/\s+/).filter(Boolean).slice(0, count).join(" ");
}

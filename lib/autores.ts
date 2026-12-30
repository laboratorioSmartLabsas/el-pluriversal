import { PLURIVERSAL_INSTAGRAM } from "@/lib/paper";

export type AuthorLink = {
  kind: "instagram" | "facebook" | "web";
  href: string;
};

export type Author = {
  slug: string;
  name: string;
  photo: string;
  bio: string;
  createdAt: number;
  link?: AuthorLink;
};

const pluriversalInstagram: AuthorLink = {
  kind: "instagram",
  href: PLURIVERSAL_INSTAGRAM,
};

export const AUTHORS: Author[] = [
  {
    slug: "inocencio-chinca",
    name: "Inocencio Chinca",
    photo: "/autores/inocencio-chinca.jpg",
    bio: "Nacido y muerto en cada batalla de la historia, gato cuántico de piel Sikuani que no está ni vivo ni muerto pero es infinito a nivel sub atómico, héroe nivel sapere aude y maestro de la digna rabia. Máximo exponente del animal que hace al hombre.",
    createdAt: Date.UTC(2026, 11, 13, 14, 20, 0),
    link: pluriversalInstagram,
  },
  {
    slug: "pluriversal",
    name: "Pluriversal",
    photo: "/autores/pluriversal.jpg",
    bio: "Un ser que somos todos y de diferentes naturalezas, contenedor del multiverso entero, padre adoptivo de toda la descendencia de los primeros hombres. Artesano, Artista, Hombre animal, Psiconauta, guerrero e investigador nivel: Retroceder nunca, rendirse jamás. Amante y soñador de tiempo completo.",
    createdAt: Date.UTC(2026, 11, 13, 14, 21, 0),
    link: pluriversalInstagram,
  },
  {
    slug: "florencia-ocampo",
    name: "Florencia Ocampo",
    photo: "/autores/florencia-ocampo.jpg",
    bio: "Nacida en 2016, hija de una mujer poeta qué es Jazmin, y un hombre animal. Niña maga maestra de tierra y en ocasiones: avalancha irrefrenable.",
    createdAt: Date.UTC(2026, 11, 13, 23, 40, 0),
  },
  {
    slug: "amber-correa",
    name: "Amber Correa",
    photo: "/autores/amber-correa.jpg",
    bio: `Una mujer hecha de preguntas.

Hay mujeres que habitan el mundo y otras que, además, lo cuestionan.

Ella parece pertenecer a las segundas.

Amarco es una amalgama de pensamientos, contradicciones y sentimientos que difícilmente encuentran acomodo en lo cotidiano. Tiene algo de poeta, algo de filósofa y mucho de alma inquieta. Encuentra en las palabras un refugio, en los libros espejos y en el arte una manera de nombrar aquello que a veces ni siquiera sabe explicar.

Hay en ella una fascinación por lo profundo, por lo que permanece oculto detrás de las apariencias, por las pequeñas tragedias de existir y las extrañas maravillas de estar vivos.

No parece buscar respuestas definitivas; quizá disfruta más de las preguntas que la obligan a mirar hacia dentro. Observa, siente, recuerda y transforma. A veces parece arder por dentro, otras veces se pierde en la contemplación silenciosa de un atardecer.

Lleva consigo cierta melancolía, no necesariamente por lo que ha perdido, sino por esa sensibilidad de quien encuentra belleza incluso en aquello que duele.

Es fuego y contemplación. Es pensamiento y emoción. Es la contradicción de querer comprender la existencia mientras aprende a simplemente vivirla.

Quizá no pretende ser comprendida por todos. Quizá tampoco intenta explicarse.

Porque hay personas que no están hechas para caber en una descripción, sino para convertirse en un universo que merece ser explorado.

Y ella, de alguna manera, parece seguir escribiéndose.

No es una historia terminada. Es una conciencia en permanente transformación….`,
    createdAt: Date.UTC(2026, 11, 13, 23, 43, 0),
    link: {
      kind: "facebook",
      href: "https://www.facebook.com/share/1ARt7kmX8F/?mibextid=wwXIfr",
    },
  },
  {
    slug: "andres-ocampo",
    name: "Andrés Ocampo",
    photo: "/autores/andres-ocampo.jpg",
    bio: "Yo no soy el que se queda, soy el que está cuando está y cuando parte se va. Soy centauro y némesis de todos los Atilas, donde poso mi pie crecen flores. Anfitrión terrestre de El Pluriversal. Autor de: Guía de bolsillo para viajar en el tiempo y el espacio 2025.",
    createdAt: Date.UTC(2026, 11, 13, 23, 45, 0),
    link: {
      kind: "instagram",
      href: "https://www.instagram.com/andreselfeliz?knvt=MWVhOW13dWNiNWZ3ag==",
    },
  },
  {
    slug: "hector-hernan-hurtado-botero",
    name: "Hector Hernan Hurtado Botero",
    photo: "/autores/hector-hernan-hurtado-botero.png",
    bio: `Puedo ser poeta. Buscando al H oral y siendo uno conectar con d´os.

Y re~sucitar voces ricas, hoý. Urgen tanques de Paz para conquistar la lengua que escriba hable y demuestre que no soy menos de lo que parezco`,
    createdAt: Date.UTC(2026, 11, 17, 16, 38, 0),
    link: {
      kind: "facebook",
      href: "https://www.facebook.com/share/19CSBfyY8n/?mibextid=wwXIfr",
    },
  },
  {
    slug: "mad-dha",
    name: "Mad Dha",
    photo: "/autores/mad-dha.jpg",
    bio: `Soy el loco Da,
por que el loco DA
da sin mediDA,
o estoy Mad.
para que se oriente mejor,
soy sur,
y nomine a perder
si usted no vino a prender
no maga perder el tiemplo de MI,
Él me DA para que yo recite,
me volví Maddah para que en mi se re cite
la vieja palabra, una nueva horma,
sin forma ni norma, pero,
que suene nor.MAL
(o por lo menos eso intiento)
aprieto el intestino
llevo el meddhahí
por que el pique de la vida me dá,
ají, así, ahí… caí
justo en la agalla llagaDÁ
para que yo re suscite
las viejas lenguas
deslenguadas, alejadas, escondidas como bandidas.
no estoy seguro si existo pero insisto en hacerlo,
¡por eso iNSiXTO!
¡aunque sea sólo en parábolas!
por rezo Pará bolas:
yo enloquecí pero si me mantengo cuerdo
es por que me acuerdo a que vine,
re cuerdo
que lo que ha hecho mí por YO es mucho,
de acuerdo con eso les extiendo mi loco
que es tal vez el menos cuerdo que recuerdo.`,
    createdAt: Date.UTC(2026, 11, 24, 9, 13, 0),
    link: pluriversalInstagram,
  },
  {
    slug: "janneth-rico-preciado",
    name: "Janneth Rico Preciado",
    photo: "/autores/janneth-rico-preciado.jpg",
    bio: `Poeta, maestra en creación escénica en curso, filósofa y Magíster en escritura creativa de la Universidad Internacional de La Rioja. Egresada del Taller de Escritores de la Universidad Central de Bogotá (TEUC). Su trabajo como narradora y actriz ha sido presentado en festivales internacionales en Ecuador, Perú, Paraguay, Chile, Uruguay, Argentina y Colombia.
 Fue jurado del Premio Nacional de Poesía Eduardo Carranza. Textos suyos aparecen en la antología: El libro del polen (Abisinia Ed., Bogotá, 2022). Morir es un país que amabas (Abisinia Ed., Bogotá, 2024) y en distintos espacios de creación literaria destacando La Rio Grande Review, publicación bilingüe de literatura y arte contemporáneo del Departamento de Escritura Creativa de la Universidad de Texas. 
Su trabajo narrativo apareció por primera vez en el libro: Pisadas en la niebla: Antología de nuevos cuentistas boyacenses (Común Presencia, Bogotá, 2010). Publicó el poemario: El refugio de los dioses (Abisinia Ed; Buenos Aires, 2023) y, con su poema Cartografía secreta de Sísifo, obtuvo el Premio Centenario de Albert Camus, organizado por la Alianza Francesa de Olavarría, Argentina.`,
    createdAt: Date.UTC(2026, 11, 30, 5, 4, 0),
  },
];

export function authorBySlug(slug: string) {
  return AUTHORS.find((author) => author.slug === slug) ?? null;
}

export function authorByName(name: string) {
  const clean = name.trim().toLocaleLowerCase("es");
  return AUTHORS.find((author) => author.name.toLocaleLowerCase("es") === clean) ?? null;
}

export function bioParagraphs(bio: string) {
  return bio
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

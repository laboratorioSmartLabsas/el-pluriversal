import { AxisRule } from "@/components/axis-rule";
import { EnergyGate } from "@/components/energy-gate";
import { LatestPublications } from "@/components/latest-publications";
import { MastCounts } from "@/components/mast-counts";
import { SectionStamps } from "@/components/section-stamps";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/paper";

export function Manifesto() {
  return (
    <>
      <header className="masthead">
        <h1>
          <span className="mast-kicker">Periódico</span>
          El Pluriversal
        </h1>
        <p className="subtitle">
          <span>atómico</span>
          <span className="galactic">GALÁCTICO</span>
          <span>infinito</span>
        </p>
        <MastCounts />
      </header>

      <AxisRule />
      <SectionStamps />
      <LatestPublications />

      <article className="manifesto" id="manifiesto">
        <div className="manifesto-head">
          <h2>
            Manifiesto Pluriversal
            <span className="folio">
              <span>Año I</span>
              <span>Nº 001</span>
              <span>03/12/2026</span>
              <span className="folio-break" />
              <span>Medellín</span>
              <span>Brazo de Orión</span>
            </span>
          </h2>
          <p className="stamp">03/12/2026</p>
        </div>

        <p className="dateline">
          En algún lugar de Medellín, Colombia, planeta “Tierra”, Vía Láctea,
          Brazo de Orión (Entre los brazos de Sagitario y Perseo, pa que se
          ubique mejor)
        </p>

        <p className="lede">
          Existen muchas guerras. Desde los infinitos tiempos los seres se
          peleaban por la energía. Luego con ayuda del verbo aprendieron a
          meterse en la energía (a ser la energía) y los otros seres que no
          alcanzaron a ocupar energía trataron de quitársela a toda costa. Y
          así empezó la guerra y la guerra continúa, la guerra por sostener la
          energía, por sostener el poder, por sostener la riqueza, por sostener
          y acaparar hasta la última migaja de pan.
        </p>

        <p className="history">
          Si hablamos de historia, las podemos contar por miles, por millones.
          En tiempo real, en el sagrado e infinito aquí y ahora, en este
          presente que es ya, las podemos contar por miles. Guerras con bombas,
          guerras con puños, guerras con palabras, guerras con ideas, guerras
          con cantos, con rezos, con espíritus.{" "}
          <span className="spirit">Espíritus de guerra,</span>{" "}
          <span className="spirit">espíritus de competencia,</span>{" "}
          <span className="spirit">espíritus de lucha.</span>
        </p>

        <p className="declare">
          Siendo así tan variopinto el menú, yo, el pluriversal, el hombre
          animal, el psiconauta, el artista artesano, el hombre que hace crecer
          flores donde pisa,{" "}
          <em>me declaro a la guerra</em> cultural, a la guerra espiritual, a
          la guerra real, si es que algo en este universo se puede llamar real.
        </p>

        <p>
          Así nosotros, niños, desde hoy 3 de diciembre de 2026 que lanzó este
          manifiesto, tenemos un nuevo militante que soy miles, sino millones,
          y por ustedes haré correr las neuronas como ríos, como mares, como
          cielos, para buscar la verdad, si es que hay alguna verdad, o para
          buscar la palabra infinita, o para buscar lo que no se nos ha perdido
          muchachos.
        </p>

        <p className="hands">
          Y como la guerra es cultural, es colectiva, es de manos que trabajan,
          de manos que sudan, que se llenan de pantano. No lo haré solo, lo
          haré de su mano. Y toda la energía que consideren pertinente poner en
          esta guerra, será verificada y reportada directamente en este
          periodico digital <span className="aside-note">(por lo barato)</span>.
        </p>

        <p>
          Aclaro, esta voz, este cuerpo, estos átomos que se descomponen y
          recomponen no soy yo, así como usted no es ni su mente, ni su cuerpo.
          Por tanto esta guerra no es contra ninguna energía pensante, es la
          guerra del saber y el amor o del saber amar tanto como él nos ama.
        </p>

        <aside className="warning" role="note">
          <p className="warning-flag" aria-hidden="true">
            Advertencia
          </p>
          <p>
            Advertencia: Aquel que se declare nuestro enemigo actualmente y
            desde hace tiempo es víctima de sí mismo, y cada intento burdo de
            ataque nos llenará más de fe, hasta mover cada montaña de la tierra
            en busca de lo buscado.
          </p>
        </aside>

        <p className="signoff">Att: El Pluriversal</p>
      </article>

      <AxisRule />

      <section className="index" aria-labelledby="indice">
        <h2 id="indice">En este periodico encontrará:</h2>
        <ol>
          <li>Textos del Pluriversal</li>
          <li>
            Un variado menú de poemas, literatura, podcast y todo aquello que
            el Pluriversal considere deba ser sabido si o si.
          </li>
          <li>in.coherencias</li>
          <li>
            Errores ortográficos, que debe constatar muy bien por que puede que
            no sean errores (o puede que sí).
          </li>
        </ol>
      </section>

      <section className="summon" aria-labelledby="llamado">
        <h2 id="llamado" className="sr-only">
          Llamado
        </h2>
        <p>Todo aquí es gratis.</p>
        <EnergyGate />
      </section>

      <section className="social" aria-label="Instagram">
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          <span className="ig-dot" aria-hidden="true" />
          <span className="ig-handle">{INSTAGRAM_HANDLE}</span>
          <span className="ig-meta">Instagram</span>
        </a>
      </section>
    </>
  );
}

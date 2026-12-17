import { EventShare } from "@/components/event-share";

function splitWhen(when: string) {
  const match = when.trim().match(/^(.*?)(?:,\s+)(\d{1,2}:\d{2}\s*(?:a\.\s*m\.|p\.\s*m\.|am|pm))\s*$/i);
  if (!match) return { date: when.trim(), time: "" };
  return { date: match[1].trim(), time: match[2].trim() };
}

export function EventBill({
  when,
  place,
  image,
  title,
  frame,
  shareId = "",
}: {
  when: string;
  place: string;
  image?: string;
  title: string;
  frame: "folio" | "piece";
  shareId?: string;
}) {
  const { date, time } = splitWhen(when);
  if (!date && !time && !place && !image) return null;
  return (
    <div className="event-bill">
      {image ? (
        <img className={frame === "folio" ? "folio-flyer" : "piece-flyer"} src={image} alt={`Afiche de ${title}`} />
      ) : null}
      {date || time || place ? (
        <div className="event-facts">
          {date ? (
            <p className="event-date">
              <span>{time ? "Fecha" : "Cuándo"}</span>
              {date}
            </p>
          ) : null}
          {time ? (
            <p className="event-time">
              <span>Hora</span>
              {time}
            </p>
          ) : null}
          {place ? (
            <p className="event-place">
              <span>Lugar</span>
              {place}
            </p>
          ) : null}
          {shareId ? <EventShare publicationId={shareId} title={title} /> : null}
        </div>
      ) : shareId ? (
        <div className="event-facts">
          <EventShare publicationId={shareId} title={title} />
        </div>
      ) : null}
    </div>
  );
}

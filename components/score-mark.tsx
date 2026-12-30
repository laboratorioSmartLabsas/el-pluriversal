const number = new Intl.NumberFormat("es-CO");

export function ScoreMark({ value }: { value: number }) {
  return (
    <span className="score-mark" aria-label={`Puntaje ${number.format(value)}`}>
      {number.format(value)}
    </span>
  );
}

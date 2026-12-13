function roll(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function Geometry({ seed }: { seed: string }) {
  const next = roll(seed);
  const marks = Array.from({ length: 7 }, (_, index) => {
    const x = 28 + next() * 264;
    const y = 18 + next() * 110;
    const size = 10 + next() * 28;
    const kind = Math.floor(next() * 4);
    const blood = next() > 0.55;
    return { index, x, y, size, kind, blood };
  });

  return (
    <svg className="geometry" viewBox="0 0 320 146" role="img" aria-label="Figura geométrica">
      <rect x="1" y="1" width="318" height="144" fill="var(--paper)" stroke="var(--ink)" />
      <circle cx="160" cy="73" r="46" fill="none" stroke="var(--blood)" strokeWidth="1.2" />
      <circle cx="160" cy="73" r="8" fill="none" stroke="var(--ink)" strokeWidth="1.2" />
      <path d="M160 27 L200 96 L120 96 Z" fill="none" stroke="var(--ink)" strokeWidth="1.2" />
      {marks.map((mark) => {
        const stroke = mark.blood ? "var(--blood)" : "var(--ink)";
        if (mark.kind === 0) {
          return <circle key={mark.index} cx={mark.x} cy={mark.y} r={mark.size / 3} fill="none" stroke={stroke} />;
        }
        if (mark.kind === 1) {
          return (
            <polygon
              key={mark.index}
              points={`${mark.x},${mark.y - mark.size / 2} ${mark.x + mark.size / 2},${mark.y + mark.size / 2} ${mark.x - mark.size / 2},${mark.y + mark.size / 2}`}
              fill="none"
              stroke={stroke}
            />
          );
        }
        if (mark.kind === 2) {
          return (
            <rect
              key={mark.index}
              x={mark.x - mark.size / 3}
              y={mark.y - mark.size / 3}
              width={mark.size / 1.5}
              height={mark.size / 1.5}
              fill="none"
              stroke={stroke}
              transform={`rotate(${Math.round(mark.size)} ${mark.x} ${mark.y})`}
            />
          );
        }
        return (
          <path
            key={mark.index}
            d={`M${mark.x - mark.size} ${mark.y} H${mark.x + mark.size} M${mark.x} ${mark.y - mark.size / 2} V${mark.y + mark.size / 2}`}
            stroke={stroke}
            fill="none"
          />
        );
      })}
    </svg>
  );
}

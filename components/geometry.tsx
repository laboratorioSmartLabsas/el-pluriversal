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

  const yOf = (y: number) => 3 + ((y - 18) / 110) * 30;
  const scale = 0.25;

  return (
    <svg className="geometry" viewBox="0 0 320 36.5" role="img" aria-label="Figura geométrica">
      <rect x="0.5" y="0.5" width="319" height="35.5" fill="var(--paper)" stroke="var(--ink)" />
      <circle cx="160" cy="18.25" r="14" fill="none" stroke="var(--blood)" strokeWidth="1" />
      <circle cx="160" cy="18.25" r="2.4" fill="none" stroke="var(--ink)" strokeWidth="1" />
      <path d="M160 6.5 L172 29 L148 29 Z" fill="none" stroke="var(--ink)" strokeWidth="1" />
      {marks.map((mark) => {
        const stroke = mark.blood ? "var(--blood)" : "var(--ink)";
        const x = mark.x;
        const y = yOf(mark.y);
        const size = mark.size * scale;
        if (mark.kind === 0) {
          return <circle key={mark.index} cx={x} cy={y} r={size / 3} fill="none" stroke={stroke} />;
        }
        if (mark.kind === 1) {
          return (
            <polygon
              key={mark.index}
              points={`${x},${y - size / 2} ${x + size / 2},${y + size / 2} ${x - size / 2},${y + size / 2}`}
              fill="none"
              stroke={stroke}
            />
          );
        }
        if (mark.kind === 2) {
          return (
            <rect
              key={mark.index}
              x={x - size / 3}
              y={y - size / 3}
              width={size / 1.5}
              height={size / 1.5}
              fill="none"
              stroke={stroke}
              transform={`rotate(${Math.round(mark.size)} ${x} ${y})`}
            />
          );
        }
        return (
          <path
            key={mark.index}
            d={`M${x - size} ${y} H${x + size} M${x} ${y - size / 2} V${y + size / 2}`}
            stroke={stroke}
            fill="none"
          />
        );
      })}
    </svg>
  );
}

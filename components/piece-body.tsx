export function PieceBody({ body }: { body: string }) {
  if (!body) return null;
  return (
    <div className="piece-body">
      {body.split("\n").map((line, index) => {
        const indent = line.match(/^ */)?.[0].length ?? 0;
        const text = line.slice(indent);
        return (
          <div
            key={index}
            className="piece-line"
            style={
              indent
                ? {
                    paddingInlineStart: `min(${indent}ch, max(${Math.min(indent, 2)}ch, calc(100% - 12rem)))`,
                  }
                : undefined
            }
          >
            {text || "\u00a0"}
          </div>
        );
      })}
    </div>
  );
}

import { cn } from "cn";

export function Mark({ className }: { className?: string }) {
  return (
    <span className={cn("mark", className)}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="36" fill="var(--blood)" />
        <circle
          cx="100"
          cy="100"
          r="74"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        />
        <line
          x1="12"
          y1="100"
          x2="188"
          y2="100"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <circle cx="12" cy="100" r="5" fill="var(--blood)" />
        <circle cx="188" cy="100" r="5" fill="var(--blood)" />
        <line
          x1="100"
          y1="6"
          x2="100"
          y2="194"
          stroke="var(--blood)"
          strokeWidth="3.4"
        />
        <text x="100" y="116" textAnchor="middle" className="mark-letters">
          EP
        </text>
      </svg>
    </span>
  );
}

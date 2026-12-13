import Link from "next/link";
import { SUBSECTIONS } from "@/lib/paper";

export function StickyNotes() {
  return (
    <ul className="sticky-board">
      {SUBSECTIONS.map((item) => (
        <li key={item.slug}>
          <Link href={`/el-pluriversal/${item.slug}`} className="sticky-note">
            <strong>{item.title}</strong>
            <span>ver más</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

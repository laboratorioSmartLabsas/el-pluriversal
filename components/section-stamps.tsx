import Link from "next/link";
import { LIBRARY, SUBSECTIONS } from "@/lib/paper";

const stamps = [
  ...SUBSECTIONS.map((item) => ({
    href: `/el-pluriversal/${item.slug}`,
    parent: "El Pluriversal",
    title: item.title,
  })),
  ...LIBRARY.map((item) => ({
    href: `/menu/${item.slug}`,
    parent: "Biblioteca",
    title: item.title,
  })),
];

export function SectionStamps() {
  return (
    <ul className="stamp-row">
      {stamps.map((stamp) => (
        <li key={stamp.href}>
          <Link href={stamp.href} className="postal">
            <span>{stamp.parent}</span>
            <strong>{stamp.title}</strong>
            <em>ver más</em>
          </Link>
        </li>
      ))}
    </ul>
  );
}

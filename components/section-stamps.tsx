import Link from "next/link";

const stamps = [
  {
    href: "/menu/biblioteca-de-autores",
    parent: "Biblioteca",
    title: "Biblioteca de autores",
  },
  {
    href: "/el-pluriversal",
    parent: "Sección",
    title: "El Pluriversal",
  },
  {
    href: "/menu/biblioteca-general",
    parent: "Biblioteca",
    title: "Biblioteca general",
  },
  {
    href: "/wunderkammer",
    parent: "Sección",
    title: "Wunderkammer",
  },
];

export function SectionStamps() {
  return (
    <ul className="stamp-row">
      {stamps.map((stamp) => (
        <li key={stamp.href}>
          <Link href={stamp.href} className="postal">
            <span>{stamp.parent}</span>
            <strong className={stamp.title.includes(" ") ? undefined : "is-long"}>{stamp.title}</strong>
            <em>ver más</em>
          </Link>
        </li>
      ))}
    </ul>
  );
}

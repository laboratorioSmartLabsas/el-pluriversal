import Link from "next/link";
import { AGENDA_BANNERS } from "@/lib/paper";

export function CastleBanners() {
  return (
    <ul className="castle-banners">
      {AGENDA_BANNERS.map((banner) => (
        <li key={banner.slug}>
          <Link href={`/agenda/${banner.slug}`} className="castle-banner">
            <span className="banner-rod" aria-hidden="true" />
            <span className="banner-cloth">
              <strong>{banner.title}</strong>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

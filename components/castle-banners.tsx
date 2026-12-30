import Link from "next/link";
import { AGENDA_BANNERS } from "@/lib/paper";

export function CastleBanners() {
  return (
    <ul className="castle-banners">
      {AGENDA_BANNERS.map((banner) => (
        <li key={banner.slug}>
          <Link href={`/agenda/${banner.slug}`} className="castle-banner" aria-label={banner.title}>
            <span className="banner-rod" aria-hidden="true" />
            <span className="banner-cloth">
              <strong aria-hidden="true">
                {[...banner.title].map((letter, index) => (
                  <span key={`${banner.slug}-${index}`}>{letter}</span>
                ))}
              </strong>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

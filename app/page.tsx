import type { Metadata } from "next";
import { Manifesto } from "@/components/manifesto";
import { HOME_SHARE_IMAGE, PAPER_NAME, shareMetadata } from "@/lib/compartir";

const homeShare = shareMetadata({
  headline: PAPER_NAME,
  description: "atómico GALÁCTICO infinito. Manifiesto Pluriversal del 03/12/2026.",
  path: "/",
  image: HOME_SHARE_IMAGE,
  imageAlt: PAPER_NAME,
  width: 1200,
  height: 630,
});

export const metadata: Metadata = {
  openGraph: homeShare.openGraph,
  twitter: homeShare.twitter,
};

export default function Home() {
  return (
    <Manifesto />
  );
}

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

const TRAIL = "pv-sendero";
const TRAIL_EVENT = "pv-sendero";

function readTrail() {
  try {
    const raw = sessionStorage.getItem(TRAIL);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function parentOf(pathname: string) {
  if (pathname.startsWith("/autor/")) return "/menu/biblioteca-de-autores";
  if (pathname.startsWith("/menu/")) return "/menu";
  if (pathname.startsWith("/el-pluriversal/")) return "/el-pluriversal";
  if (pathname.startsWith("/agenda/")) return "/agenda";
  return "/";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(TRAIL_EVENT, onStoreChange);
  return () => window.removeEventListener(TRAIL_EVENT, onStoreChange);
}

function trailLength() {
  return readTrail().length;
}

export function BackMark() {
  const pathname = usePathname();
  const router = useRouter();
  const length = useSyncExternalStore(subscribe, trailLength, () => 0);
  const canGoBack = length > 1;

  useEffect(() => {
    const trail = readTrail();
    if (trail[trail.length - 1] === pathname) return;
    if (trail.length >= 2 && trail[trail.length - 2] === pathname) trail.pop();
    else trail.push(pathname);
    sessionStorage.setItem(TRAIL, JSON.stringify(trail.slice(-30)));
    window.dispatchEvent(new Event(TRAIL_EVENT));
  }, [pathname]);

  if (pathname === "/" && !canGoBack) return null;

  function goBack() {
    if (readTrail().length > 1) {
      router.back();
      return;
    }
    router.push(parentOf(pathname));
  }

  return (
    <button type="button" className="back-mark" aria-label="Volver atrás" onClick={goBack}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H6" />
        <path d="M11 6.5 5.5 12 11 17.5" />
      </svg>
    </button>
  );
}

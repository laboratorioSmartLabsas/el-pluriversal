"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const VISIT_KEY = "pv_visita";
const START_KEY = "pv_inicio";
const HIDDEN_KEY = "pv_oculto";

function storedId() {
  const existing = sessionStorage.getItem(VISIT_KEY);
  if (
    existing &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      existing,
    )
  ) {
    return existing;
  }
  const created = crypto.randomUUID();
  sessionStorage.setItem(VISIT_KEY, created);
  if (!sessionStorage.getItem(START_KEY)) {
    sessionStorage.setItem(START_KEY, String(Date.now()));
    sessionStorage.setItem(HIDDEN_KEY, "0");
  }
  return created;
}

export function VisitTracker() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  useEffect(() => {
    const visitId = storedId();
    let hiddenAt = document.visibilityState === "hidden" ? Date.now() : 0;

    const durationMs = () => {
      const start = Number(sessionStorage.getItem(START_KEY) || Date.now());
      const hidden = Number(sessionStorage.getItem(HIDDEN_KEY) || "0");
      const liveHidden = hiddenAt ? Date.now() - hiddenAt : 0;
      return Math.max(0, Date.now() - start - hidden - liveHidden);
    };

    const send = (keepalive: boolean) => {
      const path = pathRef.current;
      if (!path || path.startsWith("/maestro")) return;
      const body = JSON.stringify({
        visitId,
        path,
        durationMs: durationMs(),
      });
      if (keepalive && navigator.sendBeacon) {
        navigator.sendBeacon("/api/visitas", new Blob([body], { type: "application/json" }));
        return;
      }
      void fetch("/api/visitas", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive,
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        send(true);
        return;
      }
      if (hiddenAt) {
        const previous = Number(sessionStorage.getItem(HIDDEN_KEY) || "0");
        sessionStorage.setItem(HIDDEN_KEY, String(previous + Date.now() - hiddenAt));
        hiddenAt = 0;
      }
    };

    if (!pathRef.current.startsWith("/maestro")) send(false);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") send(false);
    }, 20000);
    document.addEventListener("visibilitychange", onVisibility);
    const onHide = () => send(true);
    window.addEventListener("pagehide", onHide);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  useEffect(() => {
    if (pathname.startsWith("/maestro")) return;
    const visitId = storedId();
    const start = Number(sessionStorage.getItem(START_KEY) || Date.now());
    const hidden = Number(sessionStorage.getItem(HIDDEN_KEY) || "0");
    void fetch("/api/visitas", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        visitId,
        path: pathname,
        durationMs: Math.max(0, Date.now() - start - hidden),
      }),
    });
  }, [pathname]);

  return null;
}

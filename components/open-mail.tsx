"use client";

import { useEffect } from "react";
import { talk } from "@/components/talk";

export function OpenMail() {
  useEffect(() => {
    void talk("/api/mensajes/leer", {}).then(() => {
      window.dispatchEvent(new Event("pv-cuenta"));
    });
  }, []);
  return null;
}

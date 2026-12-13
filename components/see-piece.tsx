"use client";

import { useEffect } from "react";
import { talk } from "@/components/talk";

export function SeePiece({ publicationId }: { publicationId: string }) {
  useEffect(() => {
    void talk("/api/notificaciones", { publicationId }).then(() => {
      window.dispatchEvent(new Event("pv-cuenta"));
    });
  }, [publicationId]);
  return null;
}

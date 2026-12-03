"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
      <article className="hold">
        <p className="eyebrow">Falla de imprenta</p>
        <h1>Esta página se rompió</h1>
        <p>El pliego salió manchado. Puede intentar imprimirlo otra vez.</p>
        <Button type="button" className="hold-button" onClick={reset}>
          Reimprimir
        </Button>
      </article>
  );
}

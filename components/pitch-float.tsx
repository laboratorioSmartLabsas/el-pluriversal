"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { SUBMISSION_EMAIL, SUBMISSION_MAILTO } from "@/lib/paper";

export function PitchFloat() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="pitch-float" onClick={() => setOpen(true)}>
        <span>¿Te gustaría publicar tus</span>
        <span>textos en el Pluriversal?</span>
        <span>Postúlalos haciendo</span>
        <span>clic en este botón.</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="pitch-dialog" showCloseButton={false}>
          <p className="dialog-kicker">Correspondencia</p>
          <DialogTitle>Envía tu texto</DialogTitle>
          <DialogDescription className="dialog-copy">
            Envía tu texto a nuestro correo electrónico.
          </DialogDescription>
          <p className="pitch-mail">{SUBMISSION_EMAIL}</p>
          <div className="pitch-actions">
            <a className="pitch-accept" href={SUBMISSION_MAILTO} onClick={() => setOpen(false)}>
              Aceptar
            </a>
            <button type="button" className="pitch-later" onClick={() => setOpen(false)}>
              Más tarde
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

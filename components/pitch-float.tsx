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
        ¿Te gustaría publicar tus textos en el Pluriversal? Postúlalos haciendo clic en este botón.
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="pitch-dialog" showCloseButton={false}>
          <p className="dialog-kicker">Correspondencia</p>
          <DialogTitle>Envía tu texto</DialogTitle>
          <DialogDescription className="dialog-copy">
            Envía tu texto a nuestro correo electrónico.
          </DialogDescription>
          <p className="pitch-mail">{SUBMISSION_EMAIL}</p>
          <a className="pitch-accept" href={SUBMISSION_MAILTO} onClick={() => setOpen(false)}>
            Aceptar
          </a>
        </DialogContent>
      </Dialog>
    </>
  );
}

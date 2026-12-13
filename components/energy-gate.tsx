"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CHOICE_COPY, ENERGY_INVITE, LATER_COPY, PAYMENT_URL } from "@/lib/paper";

type Step = "choice" | "later";

export function EnergyGate() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("choice");

  function openGate() {
    setStep("choice");
    setOpen(true);
  }

  function leave() {
    setOpen(false);
    setStep("choice");
  }

  return (
    <div className="energy-gate">
      <svg
        className="energy-arrow"
        viewBox="0 0 48 110"
        aria-hidden="true"
      >
        <line
          x1="24"
          y1="4"
          x2="24"
          y2="78"
          stroke="currentColor"
          strokeWidth="3"
        />
        <circle cx="24" cy="4" r="4" fill="currentColor" />
        <polygon points="8,72 40,72 24,104" fill="currentColor" />
      </svg>

      <p className="energy-invite">{ENERGY_INVITE}</p>
      <Button type="button" className="energy-button" onClick={openGate}>
        <span className="energy-lead">Ponga su energía</span>{" "}
        <span className="energy-rest">haciendo clic aquí</span>
      </Button>

      <Dialog
        open={open}
        disablePointerDismissal
        onOpenChange={(next, details) => {
          if (!next) {
            details.cancel();
            return;
          }
          setOpen(true);
        }}
      >
        <DialogContent showCloseButton={false} className="energy-dialog">
          <p className="dialog-kicker">
            {step === "choice" ? "Inventario" : "Ley de la balanza"}
          </p>
          <DialogTitle className="sr-only">
            {step === "choice" ? "Ponga su energía" : "Ley de la balanza"}
          </DialogTitle>
          <DialogDescription className="dialog-copy text-base text-foreground">
            {step === "choice" ? CHOICE_COPY : LATER_COPY}
          </DialogDescription>

          {step === "choice" ? (
            <div className="choices">
              <Button
                className="choice choice-yes"
                nativeButton={false}
                render={<a href={PAYMENT_URL} />}
              >
                Aceptar
              </Button>
              <Button
                type="button"
                className="choice choice-no"
                onClick={() => setStep("later")}
              >
                Quisiera pero no tengo esa energía.
              </Button>
            </div>
          ) : (
            <div className="choices">
              <Button type="button" className="choice choice-back" onClick={leave}>
                Volver al periódico
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

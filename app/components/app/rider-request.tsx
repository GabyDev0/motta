"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconClose } from "@components/icons";

type RiderRequestProps = {
  requiresVerification: boolean;
};

const TRIGGER_CLASSES =
  "group inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-lime px-6 text-sm font-bold text-ink transition-colors hover:bg-lime-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:w-auto";

export default function RiderRequest({ requiresVerification }: RiderRequestProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!requiresVerification) {
    return (
      <Link href="/searchrider" className={TRIGGER_CLASSES}>
        Pedir un rider
        <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={TRIGGER_CLASSES}
      >
        Pedir un rider
        <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>

      {isOpen ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rider-dialog-title"
            aria-describedby="rider-dialog-description"
            tabIndex={-1}
            className="relative w-full max-w-md rounded-[2rem] border border-ink/10 bg-cream p-6 text-ink shadow-[0_40px_80px_-30px_rgba(10,20,16,0.6)] outline-none sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-xl text-muted transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
            >
              <IconClose className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-amber-900">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Verificación pendiente
            </span>

            <h2
              id="rider-dialog-title"
              className="mt-4 pr-8 text-2xl font-extrabold tracking-[-0.03em]"
            >
              Primero valida tus datos
            </h2>

            <p
              id="rider-dialog-description"
              className="mt-3 text-sm leading-relaxed text-muted"
            >
              Antes de pedir un rider, tu cuenta debe estar verificada. Valida tus datos para poder
              continuar.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:w-auto"
              >
                Ahora no
              </button>
              <Link
                href="/verify"
                onClick={() => setIsOpen(false)}
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:w-auto"
              >
                Validar mis datos
                <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Container from "@components/container";
import CtaLink from "@components/cta-link";
import Logo from "@components/logo";
import Menu from "@components/menu";
import { IconClose, IconMenu } from "@components/icons";

export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/85 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-20">
        <Logo onNavigate={close} />

        <div className="hidden items-center gap-2 lg:flex">
          <Menu />
          <CtaLink href="/login" size="md" className="ml-2">
            Iniciar sesión
          </CtaLink>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
          className="grid h-11 w-11 place-items-center rounded-2xl border border-ink/10 bg-cream-soft text-ink transition-colors hover:bg-ink/5 lg:hidden"
        >
          {isOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </Container>

      {isOpen ? (
        <div
          id="mobile-menu"
          className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-ink/10 bg-cream-soft lg:hidden"
        >
          <Container className="flex flex-col gap-4 py-5">
            <Menu orientation="vertical" onNavigate={close} />
            <CtaLink href="/signup" size="lg" className="w-full" onClick={close}>
              Regístrate
            </CtaLink>
          </Container>
        </div>
      ) : null}
    </header>
  );
}

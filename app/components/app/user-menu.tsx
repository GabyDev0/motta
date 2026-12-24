"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import StatusBadge from "@components/app/status-badge";
import UserAvatar from "@components/app/user-avatar";
import {
  IconAlert,
  IconArrowRight,
  IconChevronDown,
  IconClose,
  IconLogout,
  IconRoute,
} from "@components/icons";
import { signOut } from "@/lib/auth";
import type { ProfileStatus } from "@/lib/profile";
import { cn } from "@/lib/cn";

type UserMenuProps = {
  fullName: string | null;
  avatarUrl: string | null;
  email: string;
  status?: ProfileStatus;
};

export default function UserMenu({ fullName, avatarUrl, email, status }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRiderBannerOpen, setIsRiderBannerOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const displayName = fullName?.trim() || email || "Mi cuenta";
  const isVerified = status === "Active";
  const riderBlockMessage =
    status === "PendingVerification"
      ? "Primero debes verificar tu cuenta para poder acceder a Rider."
      : status === "Suspended"
        ? "Tu cuenta está suspendida. No puedes acceder a Rider."
        : status === "Blocked"
          ? "Tu cuenta está bloqueada. No puedes acceder a Rider."
          : "No pudimos verificar el estado de tu cuenta. Inténtalo de nuevo.";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleRiderClick() {
    setIsOpen(false);
    setIsRiderBannerOpen(true);
  }

  return (
    <>
      <div ref={wrapperRef} className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls={menuId}
          aria-label={`Abrir menú de ${displayName}`}
          className="flex items-center gap-2 rounded-full border border-ink/10 bg-cream-soft py-1 pl-1 pr-2.5 transition-colors hover:border-ink/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
        >
          <UserAvatar src={avatarUrl} name={fullName} className="h-9 w-9" />
          <span className="hidden max-w-[9rem] truncate text-sm font-semibold text-ink sm:block">
            {displayName}
          </span>
          <IconChevronDown
            className={cn(
              "h-4 w-4 text-muted transition-transform",
              isOpen && "rotate-180",
            )}
          />
        </button>

        {isOpen ? (
          <div
            id={menuId}
            className="absolute right-0 top-full z-[60] mt-2 w-72 rounded-3xl border border-ink/10 bg-cream-soft p-2 shadow-[0_30px_70px_-30px_rgba(10,20,16,0.45)]"
          >
            <div className="flex items-start gap-3 rounded-2xl bg-cream p-3">
              <UserAvatar src={avatarUrl} name={fullName} className="h-11 w-11" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">
                  {fullName?.trim() || "Sin nombre"}
                </p>
                <p className="truncate text-xs text-muted">{email || "Sin correo"}</p>
                {status ? <StatusBadge status={status} className="mt-2" /> : null}
              </div>
            </div>

            <div className="mt-1.5 border-t border-ink/10 pt-2">
              {isVerified ? (
                <Link
                  href="/rider"
                  onClick={() => setIsOpen(false)}
                  className="flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                >
                  <IconRoute className="h-4 w-4" />
                  Rider
                  <IconArrowRight className="ml-auto h-4 w-4 text-muted" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleRiderClick}
                  className="flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                >
                  <IconRoute className="h-4 w-4" />
                  Rider
                </button>
              )}

              <form action={signOut}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                >
                  <IconLogout className="h-4 w-4" />
                  Cerrar sesión
                </button>
              </form>
            </div>
          </div>
        ) : null}
      </div>

      {isRiderBannerOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              role="alert"
              className="fixed inset-x-0 top-16 z-40 border-b border-amber-300 bg-amber-50/95 px-4 py-3 text-ink shadow-[0_18px_40px_-24px_rgba(10,20,16,0.45)] backdrop-blur sm:top-20"
            >
              <div className="mx-auto flex max-w-6xl items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-ink text-amber-300">
                  <IconAlert className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed">{riderBlockMessage}</p>
                  {status === "PendingVerification" ? (
                    <Link
                      href="/verify"
                      onClick={() => setIsRiderBannerOpen(false)}
                      className="mt-2 inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-ink px-3.5 text-xs font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-amber-50"
                    >
                      Verificar cuenta
                      <IconArrowRight className="h-3.5 w-3.5 text-lime" />
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setIsRiderBannerOpen(false)}
                  aria-label="Cerrar aviso"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

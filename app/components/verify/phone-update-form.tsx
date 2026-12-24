"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FormMessage from "@components/form-message";
import LoginField from "@components/login/login-field";
import { IconArrowRight, IconPhone } from "@components/icons";
import { updatePhone } from "@/lib/phone-actions";

type PhoneUpdateFormProps = {
  currentPhone: string | null;
};

export default function PhoneUpdateForm({ currentPhone }: PhoneUpdateFormProps) {
  const [showForm, setShowForm] = useState(currentPhone === null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const hasCurrentPhone = Boolean(currentPhone);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isPending) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await updatePhone(formData);

      if (result.ok) {
        router.push("/verify");
      } else {
        setError(result.message);
      }
    });
  }

  if (currentPhone && !showForm) {
    return (
      <div className="w-full max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
          <IconPhone className="h-5 w-5" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-muted">
          Verificación de teléfono
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
          ¿Quieres cambiar tu número de teléfono?
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
          Actualmente tienes registrado el número{" "}
          <span className="font-semibold text-ink">{currentPhone}</span>. Si lo cambias, el nuevo
          número será el que uses en tu cuenta.
        </p>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
          <Link
            href="/verify"
            className="inline-flex h-12 w-full items-center justify-center rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft sm:w-auto"
          >
            No, volver
          </Link>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setShowForm(true);
            }}
            className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft sm:w-auto"
          >
            Sí, cambiar número
            <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 sm:p-10">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
        <IconPhone className="h-5 w-5" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-muted">
        Verificación de teléfono
      </p>
      <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
        {hasCurrentPhone ? "Cambia tu número de teléfono." : "Registra tu número de teléfono."}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
        {hasCurrentPhone
          ? "Ingresa tu nuevo número y confírmalo para actualizarlo."
          : "Ingresa un número de teléfono y confírmalo para continuar con la verificación de tu identidad."}
      </p>

      <form onSubmit={handleSubmit} className="mt-7">
        <div className="grid gap-5">
          <LoginField
            id="verify-phone"
            label="Número de teléfono"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+58 412 1234567"
            maxLength={25}
            required
          />
          <LoginField
            id="verify-phone-confirm"
            label="Confirmar número de teléfono"
            name="confirm_phone"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="Repite tu número"
            maxLength={25}
            required
          />
        </div>

        {error ? <FormMessage className="mt-5">{error}</FormMessage> : null}

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="group mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? hasCurrentPhone
              ? "Actualizando teléfono..."
              : "Guardando teléfono..."
            : hasCurrentPhone
              ? "Actualizar teléfono"
              : "Guardar teléfono"}
          {isPending ? null : (
            <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
          )}
        </button>
      </form>
    </div>
  );
}

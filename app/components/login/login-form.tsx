"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import FormMessage from "@components/form-message";
import GoogleButton from "@components/login/google-button";
import LoginField from "@components/login/login-field";
import PasswordField from "@components/login/password-field";
import { IconArrowRight } from "@components/icons";
import { loginWithEmail, loginWithGoogle } from "@/lib/auth";

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();
  const isBusy = isPending || isGooglePending;

  function handleEmailLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isBusy) {
      return;
    }

    setError(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await loginWithEmail(formData);

      if (result?.ok === false) {
        setError(result.message);
      }
    });
  }

  function handleGoogleLogin() {
    if (isBusy) {
      return;
    }

    setError(null);
    startGoogleTransition(async () => {
      const result = await loginWithGoogle();

      if (result?.ok === false) {
        setError(result.message);
      }
    });
  }

  return (
    <form onSubmit={handleEmailLogin} className="mt-8">
      <GoogleButton
        onClick={handleGoogleLogin}
        disabled={isBusy}
        label={isGooglePending ? "Redirigiendo a Google..." : "Continuar con Google"}
      />

      <div className="my-6 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-ink/10" />
        <span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted">
          o con tu correo
        </span>
        <span className="h-px flex-1 bg-ink/10" />
      </div>

      <div className="space-y-5">
        <LoginField
          id="login-email"
          label="Correo electrónico"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          required
        />
        <PasswordField
          id="login-password"
          label="Clave"
          name="password"
          autoComplete="current-password"
          placeholder="Ingresa tu clave"
          visibilityNoun="clave"
          required
        />
      </div>

      {error ? <FormMessage className="mt-5">{error}</FormMessage> : null}

      <button
        type="submit"
        disabled={isBusy}
        aria-busy={isBusy}
        className="group mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Iniciando sesión..." : "Iniciar sesión"}
        {isPending ? null : (
          <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
        )}
      </button>
    </form>
  );
}

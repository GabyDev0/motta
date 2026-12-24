"use client";

import { useState, useTransition } from "react";
import type { FormEvent } from "react";
import FormMessage from "@components/form-message";
import GoogleButton from "@components/login/google-button";
import LoginField from "@components/login/login-field";
import PasswordField from "@components/login/password-field";
import PasswordRequirements from "@components/signup/password-requirements";
import { IconArrowRight } from "@components/icons";
import { registerWithEmail, registerWithGoogle } from "@/lib/auth";
import { PASSWORD_MIN_LENGTH, getPasswordRequirements } from "@/lib/password";
import { cn } from "@/lib/cn";

export default function SignupForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();
  const isBusy = isPending || isGooglePending;

  const requirements = getPasswordRequirements(password);
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === password;
  const showPasswordMismatch = confirmPassword.length > 0 && !passwordsMatch;
  const passwordIsInvalid = password.length > 0 && !requirements.isValid;

  let confirmMessage = "Repite la misma contraseña para confirmarla.";
  if (confirmPassword.length > 0) {
    confirmMessage = passwordsMatch
      ? "Las contraseñas coinciden."
      : "Las contraseñas no coinciden.";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasAttemptedSubmit(true);
    setError(null);

    if (!requirements.isValid || !passwordsMatch || isBusy) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await registerWithEmail(formData);

      if (result?.ok === false) {
        setError(result.message);
      } else if (result?.ok) {
        setSuccessMessage(result.message);
      }
    });
  }

  function handleGoogleSignup() {
    if (isBusy) {
      return;
    }

    setError(null);
    startGoogleTransition(async () => {
      const result = await registerWithGoogle();

      if (result?.ok === false) {
        setError(result.message);
      }
    });
  }

  if (successMessage) {
    return (
      <div className="mt-8">
        <FormMessage tone="success">{successMessage}</FormMessage>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8">
      <GoogleButton
        onClick={handleGoogleSignup}
        disabled={isBusy}
        label={isGooglePending ? "Redirigiendo a Google..." : "Regístrate con Google"}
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
          id="signup-email"
          label="Correo electrónico"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          required
        />

        <div>
          <PasswordField
            id="signup-password"
            label="Contraseña"
            name="password"
            autoComplete="new-password"
            placeholder="Crea tu contraseña"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={PASSWORD_MIN_LENGTH}
            required
            aria-describedby="signup-password-requirements"
            aria-invalid={passwordIsInvalid}
          />
          <PasswordRequirements requirements={requirements} showErrors={hasAttemptedSubmit} />
        </div>

        <div>
          <PasswordField
            id="signup-confirm-password"
            label="Confirmar contraseña"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repite tu contraseña"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            aria-describedby="signup-confirm-status"
            aria-invalid={showPasswordMismatch}
          />
          <p
            id="signup-confirm-status"
            aria-live="polite"
            className={cn(
              "mt-2 text-xs",
              showPasswordMismatch ? "font-semibold text-red-600" : "text-muted",
            )}
          >
            {confirmMessage}
          </p>
        </div>
      </div>

      {error ? <FormMessage className="mt-5">{error}</FormMessage> : null}

      <button
        type="submit"
        disabled={isBusy}
        aria-busy={isBusy}
        className="group mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Creando cuenta..." : "Crear cuenta"}
        {isPending ? null : (
          <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
        )}
      </button>
    </form>
  );
}

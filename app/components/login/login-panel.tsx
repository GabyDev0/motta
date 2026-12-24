import Link from "next/link";
import FormMessage from "@components/form-message";
import Logo from "@components/logo";
import LoginForm from "@components/login/login-form";
import { IconArrowRight } from "@components/icons";

type LoginPanelProps = {
  oauthError?: boolean;
};

export default function LoginPanel({ oauthError = false }: LoginPanelProps) {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-cream">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-24 h-80 w-80 rounded-full bg-lime/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-lime/20 blur-3xl"
      />

      <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12 lg:py-8">
        <div className="lg:hidden">
          <Logo />
        </div>
        <Link
          href="/"
          className="group ml-auto inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-ink/70 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
        >
          <IconArrowRight className="h-4 w-4 rotate-180 transition-transform group-hover:-translate-x-0.5" />
          Volver al inicio
        </Link>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-5 pb-14 pt-4 sm:px-8 lg:px-12 lg:pb-20 lg:pt-8">
        <div className="w-full max-w-md">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
            Acceso a tu cuenta
          </p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
            Inicia sesión en Motta.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Pide tu próximo traslado o envío y coordina directo con el motorizado que te asignemos.
          </p>

          {oauthError ? (
            <FormMessage className="mt-8">
              No pudimos completar el inicio de sesión con Google. Inténtalo de nuevo.
            </FormMessage>
          ) : null}

          <LoginForm />

          <Link
            href="/signup"
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border border-ink/15 bg-cream-soft px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/30 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            ¿No tienes una cuenta?{" "}
            <span className="font-bold underline decoration-lime decoration-2 underline-offset-4">
              Regístrate
            </span>
          </Link>

          <p className="mt-7 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-deep" />
            Al iniciar sesión podrás coordinar la recogida y el pago directamente con tu motorizado.
          </p>
        </div>
      </div>

      <p className="relative z-10 px-5 pb-6 text-center text-[0.65rem] text-muted/80 lg:hidden">
        © 2026 Motta
      </p>
    </main>
  );
}

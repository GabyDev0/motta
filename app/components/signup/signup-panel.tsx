import Link from "next/link";
import Logo from "@components/logo";
import SignupForm from "@components/signup/signup-form";
import { IconArrowRight } from "@components/icons";

export default function SignupPanel() {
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
            Nuevo en Motta
          </p>
          <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
            Crea tu cuenta en Motta.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Regístrate para pedir traslados y envíos y coordinar directo con tu motorizado.
          </p>

          <SignupForm />

          <Link
            href="/login"
            className="mt-4 inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border border-ink/15 bg-cream-soft px-5 text-sm font-semibold text-ink transition-colors hover:border-ink/30 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            ¿Ya tienes una cuenta?{" "}
            <span className="font-bold underline decoration-lime decoration-2 underline-offset-4">
              Inicia sesión
            </span>
          </Link>
        </div>
      </div>

      <p className="relative z-10 px-5 pb-6 text-center text-[0.65rem] text-muted/80 lg:hidden">
        © 2026 Motta
      </p>
    </main>
  );
}

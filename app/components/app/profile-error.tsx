import Link from "next/link";
import Container from "@components/container";
import { IconAlert, IconArrowRight, IconLogout } from "@components/icons";
import { signOut } from "@/lib/auth";

export default function ProfileError() {
  return (
    <main className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-lime/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-lime/15 blur-3xl"
      />

      <Container className="relative flex items-center justify-center py-16 sm:py-24">
        <div className="w-full max-w-xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 sm:p-10">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
            <IconAlert className="h-5 w-5" />
          </span>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-muted">
            Perfil no disponible
          </p>
          <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
            No pudimos cargar tu perfil.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Intenta de nuevo en unos minutos. Si el problema continúa, cierra sesión y vuelve a
            entrar.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/app"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream sm:w-auto"
            >
              Reintentar
              <IconArrowRight className="h-4 w-4 text-lime" />
            </Link>
            <form action={signOut} className="flex-1 sm:flex-none">
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                <IconLogout className="h-4 w-4" />
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </Container>
    </main>
  );
}

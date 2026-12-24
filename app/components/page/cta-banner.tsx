import Container from "@components/container";
import CtaLink from "@components/cta-link";
import { IconArrowRight } from "@components/icons";

export default function CtaBanner() {
  return (
    <section className="bg-cream pb-20 sm:pb-24 lg:pb-28">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-lime p-8 sm:rounded-[2.5rem] sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border-[28px] border-ink/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -right-4 h-56 w-56 rounded-full border-[20px] border-ink/5"
          />

          <div className="relative max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/60">
              Empieza por aquí
            </p>
            <h2 className="mt-4 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl lg:text-5xl">
              Tu próximo traslado o envío empieza con un clic.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/70 sm:text-lg">
              Crea tu cuenta y pide al motorizado más cercano. Nosotros nos encargamos de conectarte
              con él.
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <CtaLink href="/signup" size="lg" className="w-full sm:w-auto">
                Regístrate
                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </CtaLink>
              <CtaLink
                href="#como-funciona"
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                Ver cómo funciona
              </CtaLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

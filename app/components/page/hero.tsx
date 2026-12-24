import Container from "@components/container";
import CtaLink from "@components/cta-link";
import { IconArrowRight, IconCheck } from "@components/icons";
import RidePreview from "@components/page/ride-preview";

const HIGHLIGHTS = [
  "Asignación por cercanía real",
  "Contacto directo por WhatsApp",
  "Pago directo, sin retenciones",
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-32 h-[30rem] w-[30rem] rounded-full bg-lime/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-lime/20 blur-3xl"
      />

      <Container className="relative grid gap-14 pb-20 pt-12 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pb-28 lg:pt-24">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-cream-soft px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink/70 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
            Movilidad y delivery urbano
          </p>

          <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
            <span className="block">La moto más cercana.</span>
            <span className="block">
              El trato más{" "}
              <span className="relative inline-block">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 h-3 -rotate-1 rounded-full bg-lime sm:bottom-1.5 sm:h-4"
                />
                <span className="relative">directo.</span>
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg lg:mx-0">
            Motta conecta tu traslado o envío con el motorizado disponible más cerca de ti.
            Coordinan directo por WhatsApp, pagas directo al rider y sabes cuánto cuesta antes de
            pedir.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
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

          <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2.5 text-sm text-ink/70 lg:justify-start">
            {HIGHLIGHTS.map((highlight) => (
              <li key={highlight} className="flex items-center gap-1.5">
                <IconCheck className="h-4 w-4 shrink-0 text-ink" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <RidePreview />
      </Container>
    </section>
  );
}

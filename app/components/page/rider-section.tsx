import Container from "@components/container";
import CtaLink from "@components/cta-link";
import SectionHeading from "@components/section-heading";
import { IconArrowRight, IconCheck } from "@components/icons";

const BENEFITS = [
  "Recibes solicitudes automáticas según tu cercanía y disponibilidad.",
  "Coordinas por WhatsApp y cobras directo, sin retenciones ni liquidaciones pendientes.",
  "Te registras con una validación básica de identidad y datos esenciales.",
  "Tu actividad mensual registrada define tu tramo de comisión.",
];

const TIERS = [
  {
    label: "Menos de 20 viajes/mes",
    rate: "$0",
    note: "de comisión con tarifa estándar",
  },
  {
    label: "Entre 20 y 35 viajes/mes",
    rate: "Tarifa fija",
    note: "un monto predecible por tramo",
  },
  {
    label: "Más de 35 viajes/mes",
    rate: "5%",
    note: "solo sobre el excedente, desde el viaje 36",
  },
  {
    label: "Tarifa libre o rutas especiales",
    rate: "5%",
    note: "desde el primer servicio",
  },
];

export default function RiderSection() {
  return (
    <section id="motorizados" className="bg-ink text-cream">
      <Container className="grid gap-12 py-20 sm:py-24 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-28">
        <div>
          <SectionHeading
            tone="dark"
            eyebrow="Para motorizados"
            title="Tu moto, tu tiempo. Casi todo el ingreso, tuyo."
            description="Motta te trae solicitudes cerca de ti y te deja coordinar y cobrar directo. Sin esperar a que la plataforma te liquide."
          />

          <ul className="mt-8 space-y-4">
            {BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex gap-3 text-sm leading-relaxed text-cream/80 sm:text-base"
              >
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime text-ink">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          <div className="mt-9">
            <CtaLink href="/signup" variant="lime" size="lg">
              Regístrate
              <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </CtaLink>
          </div>
        </div>

        <div className="rounded-[2rem] border border-cream/10 bg-cream/5 p-5 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime">
              Comisión por volumen mensual
            </p>
            <span className="rounded-full border border-cream/15 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-cream/60">
              Tarifa estándar
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {TIERS.map((tier) => (
              <div
                key={tier.label}
                className="rounded-2xl border border-cream/10 bg-ink-soft p-5"
              >
                <p className="text-xs font-medium text-cream/70">{tier.label}</p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-lime">
                  {tier.rate}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cream/60">{tier.note}</p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs leading-relaxed text-cream/60">
            La comisión se calcula sobre los servicios registrados en la plataforma. En el tramo de
            más de 35 viajes, el 5% aplica solo al excedente a partir del viaje 36. En tarifa libre o
            rutas especiales, el 5% aplica desde el primer servicio.
          </p>
        </div>
      </Container>
    </section>
  );
}

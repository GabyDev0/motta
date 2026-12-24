import Container from "@components/container";
import SectionHeading from "@components/section-heading";
import { IconMessage, IconMoney, IconPin, IconRoute } from "@components/icons";

const STEPS = [
  {
    number: "01",
    title: "Cuéntanos qué necesitas",
    description:
      "Indica tu punto de recogida y si es un traslado o un envío urbano. Sin formularios interminables.",
    icon: IconPin,
  },
  {
    number: "02",
    title: "Te asignamos al más cercano",
    description:
      "El sistema busca al motorizado disponible más cerca de tu ubicación y lo conecta contigo.",
    icon: IconRoute,
  },
  {
    number: "03",
    title: "Coordinan por WhatsApp",
    description:
      "Recibes un enlace directo para compartir ubicación, referencias o instrucciones de entrega.",
    icon: IconMessage,
  },
  {
    number: "04",
    title: "Pagas directo y listo",
    description:
      "El pago va directo al motorizado, sin pasarelas ni retenciones. Si algo falla, puedes reportarlo para abrir un caso de mediación.",
    icon: IconMoney,
  },
];

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="border-y border-ink/10 bg-cream-soft">
      <Container className="py-20 sm:py-24 lg:py-28">
        <SectionHeading
          eyebrow="Cómo funciona"
          title="Pedir es simple. Así de simple."
          description="Sin cotizaciones que cambian a mitad de camino ni chats interminables para encontrar quién te lleve."
        />

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const StepIcon = step.icon;

            return (
              <li
                key={step.number}
                className="flex flex-col rounded-3xl border border-ink/10 bg-cream p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-ink text-xs font-bold text-lime">
                    {step.number}
                  </span>
                  <StepIcon className="h-6 w-6 text-ink/40" />
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

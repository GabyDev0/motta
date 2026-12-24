import Container from "@components/container";
import SectionHeading from "@components/section-heading";
import { IconPlus } from "@components/icons";

const FAQS = [
  {
    question: "¿Cuánto cuesta un traslado o envío?",
    answer:
      "Los trayectos cortos con tarifa estándar cuestan $1, un precio fijo que no cambia por la demanda, la hora ni el clima. Las rutas especiales o fuera del esquema estándar se coordinan como tarifa libre.",
  },
  {
    question: "¿Quién me atiende?",
    answer:
      "Motta asigna automáticamente al motorizado disponible más cercano a tu punto de recogida. Una vez asignado, recibes un enlace directo a su WhatsApp para coordinar los detalles.",
  },
  {
    question: "¿Cómo pago?",
    answer:
      "Pagas directo al motorizado, sin pasarelas ni retenciones de la plataforma. Motta no se queda con tu dinero.",
  },
  {
    question: "¿Y si hay una incidencia?",
    answer:
      "Puedes reportarla para abrir un caso de mediación ante pérdidas, extravíos o incumplimientos de pago.",
  },
  {
    question: "¿Cómo se calcula la comisión del motorizado?",
    answer:
      "Depende de su volumen mensual y del tipo de tarifa: $0 con menos de 20 viajes de tarifa estándar al mes, tarifa fija entre 20 y 35, y 5% solo sobre el excedente desde el viaje 36. En tarifa libre o rutas especiales, el 5% aplica desde el primer servicio.",
  },
];

export default function Faq() {
  return (
    <section id="preguntas" className="bg-cream">
      <Container className="py-20 sm:py-24 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Preguntas frecuentes"
              title="Lo que quieres saber antes de pedir."
              description="Lo esencial del servicio, sin letra pequeña."
            />
          </div>

          <div className="divide-y divide-ink/10 border-y border-ink/10">
            {FAQS.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-semibold text-ink [&::-webkit-details-marker]:hidden sm:text-lg">
                  {item.question}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-transform group-open:rotate-45">
                    <IconPlus className="h-4 w-4" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 pr-8 text-sm leading-relaxed text-muted sm:text-base">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

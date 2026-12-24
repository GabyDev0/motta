import type { ReactNode } from "react";
import Container from "@components/container";
import SectionHeading from "@components/section-heading";
import { IconArrowRight, IconMessage, IconMoney, IconPin, IconTag } from "@components/icons";
import { cn } from "@/lib/cn";

type Tone = "cream" | "dark" | "lime";

const TONE_CLASSES: Record<Tone, string> = {
  cream: "border-ink/10 bg-cream-soft text-ink",
  dark: "border-cream/10 bg-ink text-cream",
  lime: "border-ink/10 bg-lime text-ink",
};

type BenefitCardProps = {
  title: string;
  description: string;
  icon: ReactNode;
  tone?: Tone;
  className?: string;
  children?: ReactNode;
};

function BenefitCard({
  title,
  description,
  icon,
  tone = "cream",
  className,
  children,
}: BenefitCardProps) {
  return (
    <article
      className={cn(
        "relative isolate overflow-hidden rounded-[1.75rem] border p-6 sm:p-8",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <span
        className={cn(
          "grid h-11 w-11 place-items-center rounded-2xl",
          tone === "dark" ? "bg-cream/10 text-lime" : "bg-ink text-lime",
        )}
      >
        {icon}
      </span>
      <h3 className="mt-5 max-w-md text-xl font-bold tracking-tight sm:text-2xl">{title}</h3>
      <p
        className={cn(
          "mt-2 max-w-md text-sm leading-relaxed sm:text-base",
          tone === "dark" ? "text-cream/70" : "text-ink/70",
        )}
      >
        {description}
      </p>
      {children}
    </article>
  );
}

export default function Benefits() {
  return (
    <section id="beneficios" className="bg-cream">
      <Container className="py-20 sm:py-24 lg:py-28">
        <SectionHeading
          eyebrow="Los cuatro fundamentales"
          title="Lo que hace que Motta funcione distinto."
          description="Tomamos la cercanía del trato directo y le sumamos la automatización de una app, sin tarifas dinámicas ni retenciones."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          <BenefitCard
            tone="dark"
            className="lg:col-span-7"
            icon={<IconPin className="h-5 w-5" />}
            title="Asignación por proximidad real"
            description="Conectamos tu solicitud con el motorizado físicamente más cercano al punto de recogida. Menos espera y cero asignaciones desde el otro lado de la ciudad."
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 -z-10 hidden h-64 w-64 sm:block"
            >
              <div className="absolute inset-0 rounded-full border border-cream/10" />
              <div className="absolute inset-8 rounded-full border border-cream/10" />
              <div className="absolute inset-16 rounded-full border border-cream/10" />
              <div className="absolute inset-24 rounded-full bg-lime/15" />
              <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime shadow-[0_0_0_5px_rgba(201,245,63,0.2)]" />
            </div>
          </BenefitCard>

          <BenefitCard
            tone="lime"
            className="lg:col-span-5"
            icon={<IconMessage className="h-5 w-5" />}
            title="Contacto directo por WhatsApp"
            description="Una vez asignado el servicio, recibes un enlace directo para coordinar ubicación, referencias o instrucciones de entrega con tu rider."
          >
            <div aria-hidden="true" className="mt-6 space-y-2">
              <p className="ml-auto w-fit max-w-[12rem] rounded-2xl rounded-br-md bg-ink px-3 py-2 text-xs font-medium text-cream">
                ¿Dónde estás exactamente?
              </p>
              <p className="w-fit max-w-[14rem] rounded-2xl rounded-bl-md bg-cream/80 px-3 py-2 text-xs font-medium text-ink">
                Frente a la plaza, portón verde.
              </p>
            </div>
          </BenefitCard>

          <BenefitCard
            className="lg:col-span-5"
            icon={<IconTag className="h-5 w-5" />}
            title="Tarifa plana para trayectos cortos"
            description="Sabes cuánto pagas antes de pedir. La tarifa estándar de $1 no cambia por la hora, la demanda ni el clima."
          >
            <div className="mt-6 flex items-end gap-2">
              <span className="text-5xl font-extrabold tracking-[-0.05em] text-ink">$1</span>
              <span className="pb-1.5 text-[0.65rem] font-bold uppercase leading-tight tracking-[0.14em] text-muted">
                tarifa estándar
                <br />
                trayectos cortos
              </span>
            </div>
          </BenefitCard>

          <BenefitCard
            className="lg:col-span-7"
            icon={<IconMoney className="h-5 w-5" />}
            title="Pago directo entre tú y el rider"
            description="El dinero va directo al motorizado, sin pasarelas ni retenciones de la plataforma. Si algo no sale bien, puedes reportar la incidencia para abrir un caso de mediación."
          >
            <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-ink/10 bg-cream px-3 py-2">
              <span className="text-xs font-bold text-ink">Tú</span>
              <IconArrowRight className="h-4 w-4 text-muted" />
              <span className="text-xs font-bold text-ink">Rider</span>
              <span className="ml-1 rounded-full bg-lime px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-ink">
                P2P
              </span>
            </div>
          </BenefitCard>
        </div>
      </Container>
    </section>
  );
}

import RiderRequest from "@components/app/rider-request";
import { IconAlert } from "@components/icons";

type RiderCardProps = {
  requiresVerification: boolean;
};

export default function RiderCard({ requiresVerification }: RiderCardProps) {
  return (
    <section className="relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] bg-ink p-6 text-cream sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-7rem] top-1/2 hidden h-80 w-80 -translate-y-1/2 sm:block"
      >
        <div className="absolute inset-0 rounded-full border border-cream/10" />
        <div className="absolute inset-12 rounded-full border border-cream/10" />
        <div className="absolute inset-24 rounded-full border border-cream/10" />
        <div className="absolute inset-36 rounded-full bg-lime/10 blur-xl" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-lime">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" />
          Pedir un rider
        </p>

        <h2 className="mt-4 max-w-lg text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-4xl">
          Tu próximo traslado o envío, a un toque.
        </h2>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/70 sm:text-base">
          Pide un rider y te conectamos con el motorizado disponible más cercano. Coordinas por
          WhatsApp y pagas directo.
        </p>

        {requiresVerification ? (
          <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-xs leading-relaxed text-amber-100 sm:text-sm">
            <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
            Tu cuenta está pendiente de verificación. Valida tus datos para poder pedir un rider.
          </p>
        ) : null}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <RiderRequest requiresVerification={requiresVerification} />
          <p className="text-xs text-cream/50">Pago directo, sin retenciones.</p>
        </div>
      </div>
    </section>
  );
}

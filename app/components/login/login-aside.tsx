import Logo from "@components/logo";
import { IconMessage, IconMoney, IconPin } from "@components/icons";

const HIGHLIGHTS = [
  {
    icon: IconPin,
    title: "El motorizado más cercano",
    description: "Asignación automática por proximidad real a tu punto de recogida.",
  },
  {
    icon: IconMessage,
    title: "Contacto directo por WhatsApp",
    description: "Coordina ubicación, referencias e instrucciones sin chats cerrados.",
  },
  {
    icon: IconMoney,
    title: "Tarifa clara y pago directo",
    description: "Sabes cuánto pagas antes de pedir. El dinero va directo al rider.",
  },
];

export default function LoginAside() {
  return (
    <aside className="relative hidden overflow-hidden bg-ink text-cream lg:flex lg:min-h-dvh lg:flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 h-[38rem] w-[38rem] rounded-full bg-lime/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-lime/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(244,241,231,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,241,231,0.07) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-9rem] top-1/2 hidden h-[28rem] w-[28rem] -translate-y-1/2 xl:block"
      >
        <div className="absolute inset-0 rounded-full border border-cream/10" />
        <div className="absolute inset-16 rounded-full border border-cream/10" />
        <div className="absolute inset-32 rounded-full border border-cream/10" />
        <div className="absolute inset-44 rounded-full bg-lime/10 blur-2xl" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col px-10 py-10 xl:px-16 xl:py-14">
        <div className="flex items-center justify-between gap-4">
          <Logo tone="light" />
          <span className="rounded-full border border-cream/15 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-cream/60">
            Acceso
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center py-12">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-lime">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            Movilidad y delivery urbano
          </p>

          <h2 className="mt-5 max-w-xl text-balance text-4xl font-extrabold leading-[1.03] tracking-[-0.045em] xl:text-[3.4rem]">
            Tu próximo traslado o envío empieza{" "}
            <span className="relative inline-block">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 h-3 -rotate-1 rounded-full bg-lime/30"
              />
              <span className="relative text-lime">aquí.</span>
            </span>
          </h2>

          <p className="mt-5 max-w-md text-base leading-relaxed text-cream/70">
            Accede para pedir lo que necesitas. Motta conecta tu solicitud con el motorizado
            disponible más cercano a ti.
          </p>

          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: HighlightIcon, title, description }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime text-ink">
                  <HighlightIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-cream sm:text-base">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-cream/60">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-cream/40">© 2026 Motta. Hecho para mover la ciudad.</p>
      </div>
    </aside>
  );
}

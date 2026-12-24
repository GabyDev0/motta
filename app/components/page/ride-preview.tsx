import { IconMessage, IconMoney, IconPin, IconStar } from "@components/icons";

const MAP_PATTERN_ID = "motta-map-grid";

export default function RidePreview() {
  return (
    <div
      role="img"
      aria-label="Ejemplo de una solicitud en Motta: el rider más cercano está en camino a 350 metros, la tarifa plana es de 1 dólar y la coordinación es por WhatsApp."
      className="relative mx-auto w-full max-w-md px-2 sm:px-0"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-8 bottom-6 top-10 rounded-[3rem] bg-lime/60 blur-2xl"
      />

      <div className="relative rounded-[2.25rem] border border-ink/10 bg-cream-soft p-4 shadow-[0_40px_80px_-36px_rgba(10,20,16,0.45)] sm:p-5">
        <div className="flex items-center justify-between gap-3 px-1 pb-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-deep opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-ink" />
            </span>
            <span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-ink/60">
              En camino
            </span>
          </div>
          <span className="rounded-full bg-ink px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-lime">
            Motta
          </span>
        </div>

        <div className="relative h-44 overflow-hidden rounded-3xl border border-ink/10 bg-cream sm:h-48">
          <svg
            viewBox="0 0 420 208"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <pattern id={MAP_PATTERN_ID} width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M28 0H0V28" fill="none" stroke="#e6e0d1" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="420" height="208" fill="#f0ecdf" />
            <rect width="420" height="208" fill={`url(#${MAP_PATTERN_ID})`} />

            <path d="M-20 158 L440 72" stroke="#ffffff" strokeWidth="20" strokeLinecap="round" />
            <path
              d="M-20 158 L440 72"
              stroke="#ddd6c4"
              strokeWidth="1.5"
              strokeDasharray="9 9"
              strokeLinecap="round"
            />
            <path d="M96 -20 L170 228" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
            <path
              d="M96 -20 L170 228"
              stroke="#ddd6c4"
              strokeWidth="1.2"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />

            <path
              d="M80 132 C 150 112, 220 108, 330 64"
              fill="none"
              stroke="#0a1410"
              strokeWidth="2.5"
              strokeDasharray="5 7"
              strokeLinecap="round"
            />

            <circle cx="80" cy="132" r="9" fill="#0a1410" />
            <circle cx="80" cy="132" r="3.2" fill="#c9f53f" />
            <circle cx="330" cy="64" r="9" fill="#c9f53f" stroke="#0a1410" strokeWidth="2.2" />
            <circle cx="330" cy="64" r="2.6" fill="#0a1410" />
            <circle cx="212" cy="108" r="10" fill="#ffffff" stroke="#0a1410" strokeWidth="1.6" />
            <circle cx="212" cy="108" r="4" fill="#c9f53f" stroke="#0a1410" strokeWidth="1.4" />
          </svg>

          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-cream-soft/95 px-2.5 py-1 text-[0.65rem] font-semibold text-ink shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-ink" />
            Recogida
          </span>
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-cream-soft/95 px-2.5 py-1 text-[0.65rem] font-semibold text-ink shadow-sm backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
            Destino
          </span>
        </div>

        <div className="mt-4 space-y-2 px-1">
          <div className="flex items-start gap-2.5">
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-ink" />
            <div className="min-w-0">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted">Recogida</p>
              <p className="truncate text-sm font-semibold text-ink">Av. Principal, frente a la plaza</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-lime-deep ring-2 ring-lime" />
            <div className="min-w-0">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted">Destino</p>
              <p className="truncate text-sm font-semibold text-ink">Taller del centro</p>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-ink/10 bg-white/70 p-3.5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-lime">
              JR
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">Jorge R. · Rider</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                <span className="inline-flex items-center gap-1">
                  <IconPin className="h-3.5 w-3.5" />a 350 m
                </span>
                <span className="inline-flex items-center gap-1">
                  <IconStar className="h-3.5 w-3.5 text-lime-deep" />4,9
                </span>
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-muted">Tarifa plana</p>
              <p className="text-xl font-extrabold tracking-tight text-ink">$1</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 py-2.5 text-sm font-bold text-ink">
            <IconMessage className="h-4 w-4" />
            Coordinar por WhatsApp
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-3 hidden animate-float items-center gap-3 rounded-2xl border border-ink/10 bg-ink px-4 py-3 text-cream shadow-[0_20px_40px_-16px_rgba(10,20,16,0.6)] sm:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-ink">
          <IconMoney className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-xs font-bold">Pago directo</span>
          <span className="block text-[0.65rem] uppercase tracking-[0.12em] text-cream/60">
            Sin retenciones
          </span>
        </span>
      </div>
    </div>
  );
}

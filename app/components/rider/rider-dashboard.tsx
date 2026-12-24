import Link from "next/link";
import type { ReactNode } from "react";
import {
  IconArrowRight,
  IconMoney,
  IconRoute,
  IconStar,
  IconTag,
} from "@components/icons";
import type { CurrentRider } from "@/lib/riders";

const DATE_FORMATTER = new Intl.DateTimeFormat("es-VE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const NUMBER_FORMATTER = new Intl.NumberFormat("es-VE", {
  maximumFractionDigits: 0,
});

function formatLastPayment(value: string | null) {
  if (!value) {
    return "Sin pagos";
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMATTER.format(date);
}

function formatDebt(value: number | null) {
  return `$${NUMBER_FORMATTER.format(value ?? 0)}`;
}

function calculateRating(ratingAvg: number | null, ratingCount: number | null) {
  if (ratingAvg === null || ratingCount === null || ratingCount <= 0) {
    return null;
  }

  return Math.min(5, Math.max(0, (ratingAvg / ratingCount) * 5));
}

type InfoRowProps = {
  label: string;
  children: ReactNode;
};

function InfoRow({ label, children }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold text-ink">{children}</dd>
    </div>
  );
}

type RiderDashboardProps = {
  rider: CurrentRider;
};

export default function RiderDashboard({ rider }: RiderDashboardProps) {
  const rating = calculateRating(rider.ratingAvg, rider.ratingCount);
  const ratingCount = rider.ratingCount ?? 0;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
          Cuenta de rider
        </p>
        <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
          Tu cuenta de rider.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Consulta los datos de tu moto y tu actividad. Cuando quieras recibir solicitudes,
          actívate.
        </p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Tu moto</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Datos de tu moto
          </h2>
          <dl className="mt-5 divide-y divide-ink/10 border-t border-ink/10 text-sm">
            <InfoRow label="Marca de la moto">{rider.motorcycleBrand ?? "—"}</InfoRow>
            <InfoRow label="Modelo de la moto">{rider.motorcycleModel ?? "—"}</InfoRow>
            <InfoRow label="Color de la moto">{rider.motorcycleColor ?? "—"}</InfoRow>
            <InfoRow label="Número de placa">{rider.plateNumber ?? "—"}</InfoRow>
          </dl>
        </article>

        <article className="rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
            Tu actividad
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Rendimiento
          </h2>
          <dl className="mt-5 divide-y divide-ink/10 border-t border-ink/10 text-sm">
            <InfoRow label="Reseña">
              {rating === null ? (
                "Sin reseñas"
              ) : (
                <span className="inline-flex flex-col items-end">
                  <span className="inline-flex items-center gap-1.5">
                    <IconStar className="h-4 w-4 text-lime-deep" />
                    {rating.toFixed(1)} / 5
                  </span>
                  <span className="text-xs font-normal text-muted">
                    {ratingCount} {ratingCount === 1 ? "reseña" : "reseñas"}
                  </span>
                </span>
              )}
            </InfoRow>
            <InfoRow label="Último pago">{formatLastPayment(rider.lastPage)}</InfoRow>
            <InfoRow label="Deuda">{formatDebt(rider.debt)}</InfoRow>
          </dl>
        </article>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href="/rider/watch"
          className="group inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <IconRoute className="h-4 w-4 text-lime" />
          Activarse
          <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          href="/rider/moto"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <IconTag className="h-4 w-4" />
          Cambiar Moto
        </Link>
        <Link
          href="/rider/debt"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <IconMoney className="h-4 w-4" />
          Pagar deuda
        </Link>
      </div>
    </div>
  );
}

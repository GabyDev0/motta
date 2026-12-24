import Link from "next/link";
import { IconArrowRight, IconRoute } from "@components/icons";
import { RIDER_PENDING_MESSAGE } from "@/lib/rider";

export default function RiderPending() {
  return (
    <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 sm:p-10">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
        <IconRoute className="h-5 w-5" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-muted">
        Verificación de rider
      </p>
      <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
        Tu solicitud está en revisión.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
        {RIDER_PENDING_MESSAGE}
      </p>

      <div className="mt-8">
        <Link
          href="/app"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft"
        >
          Volver al panel
          <IconArrowRight className="h-4 w-4 text-lime" />
        </Link>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconAlert, IconArrowRight, IconPin } from "@components/icons";
import {
  closeTrip,
  getTripAssignment,
  searchRider,
} from "@/lib/trip-actions";
import {
  SEARCH_LEVEL_WAIT_MS,
  SEARCH_MAX_LEVEL,
  SEARCH_POLL_INTERVAL_MS,
} from "@/lib/trips";
import { isUuid } from "@/lib/uuid";

type SearchStatus = "searching" | "extending" | "failed" | "error";
type AssignmentWaitResult = "assigned" | "timeout" | "error" | "cancelled";

type SearchRiderWatchProps = {
  tripId: string | null;
};

function SearchingPulse() {
  return (
    <div className="relative mx-auto grid h-64 w-64 place-items-center">
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-ping rounded-full border border-lime-deep/40"
      />
      <span
        aria-hidden="true"
        className="absolute inset-8 animate-ping rounded-full border border-lime-deep/35"
        style={{ animationDelay: "0.6s" }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-16 animate-ping rounded-full border border-lime-deep/30"
        style={{ animationDelay: "1.2s" }}
      />
      <span className="relative grid h-28 w-28 place-items-center rounded-full bg-ink text-lime shadow-[0_30px_60px_-25px_rgba(10,20,16,0.7)]">
        <IconPin className="h-10 w-10" />
      </span>
    </div>
  );
}

function SearchActionLink({ label }: { label: string }) {
  return (
    <Link
      href="/searchrider"
      className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft"
    >
      {label}
      <IconArrowRight className="h-4 w-4 text-lime" />
    </Link>
  );
}

export default function SearchRiderWatch({ tripId }: SearchRiderWatchProps) {
  const router = useRouter();
  const [status, setStatus] = useState<SearchStatus>("searching");
  const [message, setMessage] = useState("Buscando un rider cercano...");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tripId || !isUuid(tripId)) {
      return;
    }

    let cancelled = false;
    const timers = new Set<number>();

    function wait(ms: number) {
      return new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          resolve();
        }, ms);

        timers.add(timer);
      });
    }

    async function waitForAssignment(): Promise<AssignmentWaitResult> {
      const deadline = performance.now() + SEARCH_LEVEL_WAIT_MS;

      while (performance.now() < deadline) {
        const remaining = deadline - performance.now();
        await wait(Math.min(SEARCH_POLL_INTERVAL_MS, remaining));

        if (cancelled) {
          return "cancelled";
        }

        alert("HEY")
        const assignment = await getTripAssignment(tripId as string);
        alert(assignment)
        if (cancelled) {
          return "cancelled";
        }

        if (!assignment.ok) {
          setStatus("error");
          setError(assignment.message);
          return "error";
        }

        if (assignment.assigned) {
          return "assigned";
        }
      }

      return "timeout";
    }

    async function failSearch() {
      if (cancelled) {
        return;
      }

      setStatus("failed");
      setMessage("No se encontró Rider para este pedido");

      try {
        const closeResult = await closeTrip(tripId as string);

        if (!closeResult.ok) {
          console.error("No se pudo cerrar el viaje:", closeResult.message);
        }
      } catch (error) {
        console.error("Error al cerrar el viaje:", error);
      }
    }

    async function run() {
      const initialAssignment = await getTripAssignment(tripId as string);

      if (cancelled) {
        return;
      }

      if (!initialAssignment.ok) {
        setStatus("error");
        setError(initialAssignment.message);
        return;
      }

      if (initialAssignment.assigned) {
        router.replace(`/trip?id=${tripId}`);
        return;
      }

      for (let level = 1; level <= SEARCH_MAX_LEVEL; level += 1) {
        if (cancelled) {
          return;
        }

        if (level > 1) {
          setStatus("extending");
          setMessage(
            level === 2
              ? "Extendiendo distancia..."
              : "Alargando búsqueda...",
          );
          await wait(900);

          if (cancelled) {
            return;
          }
        }

        const result = await searchRider({
          tripId: tripId as string,
          lvldistance: level,
        });

        if (cancelled) {
          return;
        }

        if (!result.ok) {
          setStatus("error");
          setError(result.message);
          return;
        }

        if (result.assigned) {
          router.replace(`/trip?id=${tripId}`);
          return;
        }

        if (result.nriders === 0) {
          if (level < SEARCH_MAX_LEVEL) {
            continue;
          }

          await failSearch();
          return;
        }

        setStatus("searching");
        setMessage(
          level === 1
            ? "Buscando un rider cercano..."
            : "Buscando riders en un rango más amplio...",
        );

        const outcome = await waitForAssignment();

        if (cancelled) {
          return;
        }

        if (outcome === "assigned") {
          router.replace(`/trip?id=${tripId}`);
          return;
        }

        if (outcome === "error") {
          return;
        }
      }

      await failSearch();
    }

    void run().catch((runError) => {
      if (cancelled) {
        return;
      }

      console.error("Error en la búsqueda de rider:", runError);
      setStatus("error");
      setError("No pudimos continuar la búsqueda. Inténtalo de nuevo.");
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [router, tripId]);

  if (!tripId || !isUuid(tripId)) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 text-center sm:p-10">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
          <IconAlert className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
          Búsqueda no válida.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          No recibimos un identificador de viaje válido.
        </p>
        <div className="mt-8">
          <SearchActionLink label="Volver a pedir un rider" />
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 text-center sm:p-10"
      >
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
          <IconAlert className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
          No pudimos continuar la búsqueda.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{error}</p>
        <div className="mt-8">
          <SearchActionLink label="Volver a intentarlo" />
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div
        role="status"
        className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-8 text-center sm:p-10"
      >
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
          <IconAlert className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
          No se encontró Rider para este pedido
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Puedes intentarlo de nuevo con otro origen o destino.
        </p>
        <div className="mt-8">
          <SearchActionLink label="Pedir otro rider" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream-soft p-6 text-center sm:p-10">
      <SearchingPulse />
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-muted">
        Búsqueda en curso
      </p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
        Buscando un rider...
      </h1>
      <p aria-live="polite" className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
        {message}
      </p>
    </div>
  );
}

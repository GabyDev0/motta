"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import FormMessage from "@components/form-message";
import MapCanvas from "@components/map/map-canvas";
import type { MapMarker } from "@components/map/types";
import { IconPin, IconRoute } from "@components/icons";
import { cn } from "@/lib/cn";
import {
  formatDistanceKm,
  isValidGeoPoint,
} from "@/lib/geo";
import {
  acceptDelivery,
  fetchRiderNotifications,
  updateRiderPresence,
} from "@/lib/rider-watch-actions";
import {
  RIDER_NOTIFICATION_POLL_MS,
  RIDER_PRESENCE_INTERVAL_MS,
  type RiderNotification,
} from "@/lib/rider-watch";

type PresenceState = "loading" | "active" | "error";

const GEOLOCATION_PERMISSION_DENIED = 1;

export default function RiderWatchPanel() {
  const router = useRouter();
  const [items, setItems] = useState<RiderNotification[]>([]);
  const [index, setIndex] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(false);
  const [presenceState, setPresenceState] = useState<PresenceState>("loading");
  const [presenceError, setPresenceError] = useState<string | null>(null);
  const rejectedRef = useRef<Set<string>>(new Set());
  const isLeavingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let intervalId: number | null = null;
    let timeoutId: number | null = null;
    let inFlight = false;

    async function poll() {
      if (cancelled || inFlight || isLeavingRef.current) {
        return;
      }

      inFlight = true;

      try {
        const result = await fetchRiderNotifications();

        if (cancelled) {
          return;
        }

        if (!result.ok) {
          setLoadError(result.message);
          return;
        }

        setLoadError(null);
        setWarning(result.warning);
        setItems((previous) => {
          const existing = new Set(previous.map((item) => item.tripId));
          const additions = result.notifications.filter(
            (notification) =>
              !existing.has(notification.tripId) &&
              !rejectedRef.current.has(notification.tripId),
          );

          return additions.length > 0 ? [...previous, ...additions] : previous;
        });
      } catch {
        if (!cancelled) {
          setLoadError("No pudimos actualizar las notificaciones.");
        }
      } finally {
        inFlight = false;
      }
    }

    timeoutId = window.setTimeout(() => {
      void poll();
      intervalId = window.setInterval(() => {
        void poll();
      }, RIDER_NOTIFICATION_POLL_MS);
    }, 0);

    return () => {
      cancelled = true;

      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }

      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let intervalId: number | null = null;
    let timeoutId: number | null = null;
    let inFlight = false;

    function requestPresence() {
      if (inFlight) {
        return;
      }

      if (!navigator.geolocation) {
        setPresenceState("error");
        setPresenceError(
          "Tu navegador no permite usar la ubicación. Actívala para recibir solicitudes.",
        );
        return;
      }

      inFlight = true;

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            if (cancelled) {
              return;
            }

            const point = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };

            if (!isValidGeoPoint(point)) {
              setPresenceState("error");
              setPresenceError("No pudimos usar tu ubicación actual.");
              return;
            }

            try {
              const result = await updateRiderPresence(point);

              if (cancelled) {
                return;
              }

              if (result.ok) {
                setPresenceState("active");
                setPresenceError(null);
              } else {
                setPresenceState("error");
                setPresenceError(result.message);
              }
            } catch (presenceUpdateError) {
              console.error("Error al actualizar la presencia:", presenceUpdateError);

              if (!cancelled) {
                setPresenceState("error");
                setPresenceError("No pudimos actualizar tu ubicación.");
              }
            }
          } finally {
            inFlight = false;
          }
        },
        (geoError) => {
          inFlight = false;

          if (cancelled) {
            return;
          }

          setPresenceState("error");
          setPresenceError(
            geoError.code === GEOLOCATION_PERMISSION_DENIED
              ? "Activa el permiso de ubicación para seguir recibiendo solicitudes."
              : "No pudimos obtener tu ubicación. Inténtalo de nuevo.",
          );
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    }

    timeoutId = window.setTimeout(requestPresence, 0);
    intervalId = window.setInterval(
      requestPresence,
      RIDER_PRESENCE_INTERVAL_MS,
    );

    return () => {
      cancelled = true;

      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }

      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  const current = items[index] ?? null;
  const currentOrigin = current?.origin ?? null;
  const currentDestination = current?.destination ?? null;

  const originMarkers = useMemo<MapMarker[]>(
    () =>
      currentOrigin
        ? [
            {
              id: "origin",
              position: currentOrigin,
              label: "Origen",
              tone: "origin",
            },
          ]
        : [],
    [currentOrigin],
  );

  const destinationMarkers = useMemo<MapMarker[]>(
    () =>
      currentDestination
        ? [
            {
              id: "destination",
              position: currentDestination,
              label: "Destino",
              tone: "destination",
            },
          ]
        : [],
    [currentDestination],
  );

  async function handleAccept() {
    if (!current || isAccepting) {
      return;
    }

    setIsAccepting(true);
    setNotice(null);

    try {
      const result = await acceptDelivery(current.tripId);

      if (!result.ok) {
        setNotice(result.message);
        setIsAccepting(false);
        return;
      }

      if (result.accepted) {
        isLeavingRef.current = true;
        router.replace(`/trip?id=${current.tripId}`);
        return;
      }

      rejectedRef.current.add(current.tripId);
      setNotice("El viaje ya tenía un rider asignado.");
      setIndex((value) => value + 1);
      setIsAccepting(false);
    } catch (acceptError) {
      console.error("Error al aceptar el viaje:", acceptError);
      setNotice("No pudimos aceptar el viaje. Inténtalo de nuevo.");
      setIsAccepting(false);
    }
  }

  function handleReject() {
    if (!current || isAccepting) {
      return;
    }

    rejectedRef.current.add(current.tripId);
    setNotice(null);
    setIndex((value) => value + 1);
  }

  const presenceLabel =
    presenceState === "active"
      ? "Ubicación activa"
      : presenceState === "loading"
        ? "Activando ubicación..."
        : "Sin ubicación";

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
            Rider
          </p>
          <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
            Recibe solicitudes.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Mantén esta página abierta. Las solicitudes cercanas aparecerán aquí una por una.
          </p>
        </div>

        <div
          aria-live="polite"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-ink/10 bg-cream-soft px-3 py-1.5 text-xs font-bold text-muted"
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-full",
              presenceState === "active"
                ? "bg-lime-deep"
                : presenceState === "loading"
                  ? "animate-pulse bg-amber-400"
                  : "bg-red-500",
            )}
          />
          {presenceLabel}
        </div>
      </div>

      {presenceError ? (
        <p
          role="status"
          className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          {presenceError}
        </p>
      ) : null}

      {loadError ? <FormMessage className="mt-4">{loadError}</FormMessage> : null}

      {warning ? (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          {warning}
        </p>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          {notice}
        </p>
      ) : null}

      {current ? (
        <article className="mt-6 rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
                Nueva solicitud
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                Viaje disponible
              </h2>
            </div>
            <span
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-bold",
                current.priceLabel === "1$"
                  ? "border-lime-deep/40 bg-lime/30 text-ink"
                  : "border-amber-300 bg-amber-50 text-amber-900",
              )}
            >
              {current.priceLabel ?? "Precio no disponible"}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/70">
                Origen
              </p>
              {current.origin ? (
                <div className="mt-3">
                  <MapCanvas
                    center={current.origin}
                    zoom={15}
                    markers={originMarkers}
                    ariaLabel="Mapa del origen del viaje"
                    className="h-44"
                  />
                </div>
              ) : (
                <div className="mt-3 grid h-44 place-items-center rounded-2xl border border-dashed border-ink/15 bg-cream px-4 text-center text-xs text-muted">
                  Ubicación no disponible.
                </div>
              )}
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {current.originAddress ?? "Sin dirección de origen"}
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink/70">
                Destino
              </p>
              {current.destination ? (
                <div className="mt-3">
                  <MapCanvas
                    center={current.destination}
                    zoom={15}
                    markers={destinationMarkers}
                    ariaLabel="Mapa del destino del viaje"
                    className="h-44"
                  />
                </div>
              ) : (
                <div className="mt-3 grid h-44 place-items-center rounded-2xl border border-dashed border-ink/15 bg-cream px-4 text-center text-xs text-muted">
                  Ubicación no disponible.
                </div>
              )}
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {current.destinationAddress ?? "Sin dirección de destino"}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-cream px-4 py-3 text-sm text-muted">
            <span className="inline-flex items-center gap-2">
              <IconPin className="h-4 w-4 text-ink/60" />
              Distancia en línea recta:{" "}
              <strong className="font-semibold text-ink">
                {current.distanceKm === null
                  ? "No disponible"
                  : formatDistanceKm(current.distanceKm)}
              </strong>
            </span>
            <span>
              Precio:{" "}
              <strong className="font-semibold text-ink">
                {current.priceLabel ?? "No disponible"}
              </strong>
            </span>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleReject}
              disabled={isAccepting}
              className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-ink/15 px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              Rechazar
            </button>
            <button
              type="button"
              onClick={() => void handleAccept()}
              disabled={isAccepting}
              className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isAccepting ? "Aceptando..." : "Aceptar"}
            </button>
          </div>
        </article>
      ) : (
        <article className="mt-6 rounded-[2rem] border border-ink/10 bg-cream-soft p-8 text-center sm:p-10">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ink text-lime">
            <IconRoute className="h-5 w-5" />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Esperando solicitudes
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
            Cuando un pasajero solicite un rider cerca de ti, verás la solicitud aquí.
          </p>
        </article>
      )}
    </div>
  );
}

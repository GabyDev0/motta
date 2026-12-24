"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import FormMessage from "@components/form-message";
import LoginField from "@components/login/login-field";
import MapCanvas from "@components/map/map-canvas";
import type { MapMarker } from "@components/map/types";
import { IconArrowRight, IconPin } from "@components/icons";
import { cn } from "@/lib/cn";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  isValidGeoPoint,
  type GeoPoint,
} from "@/lib/geo";
import { createTrip } from "@/lib/trip-actions";

type GeoState = "locating" | "ready" | "unavailable";
type OriginSource = "gps" | "manual" | null;
type DestinationMode = "map" | "text";

const GEOLOCATION_PERMISSION_DENIED = 1;

export default function SearchRiderForm() {
  const router = useRouter();
  const [origin, setOrigin] = useState<GeoPoint | null>(null);
  const [originSource, setOriginSource] = useState<OriginSource>(null);
  const [geoState, setGeoState] = useState<GeoState>("locating");
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [destinationMode, setDestinationMode] = useState<DestinationMode>("map");
  const [destination, setDestination] = useState<GeoPoint | null>(null);
  const [destinationText, setDestinationText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const requestIdRef = useRef(0);

  const locateUser = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoState("unavailable");
      setGeoMessage(
        "Tu navegador no permite usar la ubicación. Selecciona tu origen en el mapa.",
      );
      return;
    }

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    setGeoState("locating");
    setGeoMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== requestIdRef.current) {
          return;
        }

        const point = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (!isValidGeoPoint(point)) {
          setGeoState("unavailable");
          setGeoMessage("No pudimos usar tu ubicación. Selecciónala en el mapa.");
          return;
        }

        setOrigin(point);
        setOriginSource("gps");
        setGeoState("ready");
        setGeoMessage(null);
        setError(null);
      },
      (geoError) => {
        if (requestId !== requestIdRef.current) {
          return;
        }
        console.log(geoError)

        setGeoState("unavailable");
        setGeoMessage(
          geoError.code === GEOLOCATION_PERMISSION_DENIED
            ? "No tenemos permiso para usar tu ubicación. Selecciona tu origen en el mapa."
            : "No pudimos obtener tu ubicación. Selecciona tu origen en el mapa.",
        );
      },
      {
        enableHighAccuracy: false,// cambiar a true
        timeout: 10000,
        maximumAge: 0,
      },
    );
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => locateUser(), 0);

    return () => {
      window.clearTimeout(timer);
      requestIdRef.current += 1;
    };
  }, [locateUser]);

  const originMarkers = useMemo<MapMarker[]>(
    () =>
      origin
        ? [
            {
              id: "origin",
              position: origin,
              label: "Origen",
              tone: "origin",
            },
          ]
        : [],
    [origin],
  );

  const destinationMarkers = useMemo<MapMarker[]>(() => {
    const markers: MapMarker[] = [];

    if (origin) {
      markers.push({
        id: "origin",
        position: origin,
        label: "Origen",
        tone: "origin",
      });
    }

    if (destination) {
      markers.push({
        id: "destination",
        position: destination,
        label: "Destino",
        tone: "destination",
      });
    }

    return markers;
  }, [destination, origin]);

  function handleOriginPick(point: GeoPoint) {
    setOrigin(point);
    setOriginSource("manual");
    setGeoMessage(null);
    setError(null);
  }

  function handleDestinationPick(point: GeoPoint) {
    setDestination(point);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isPending) {
      return;
    }

    if (!origin || !isValidGeoPoint(origin)) {
      setError("Selecciona tu ubicación de origen.");
      return;
    }

    let destinationPoint: GeoPoint | null = null;

    if (destinationMode === "map") {
      if (!destination || !isValidGeoPoint(destination)) {
        setError("Selecciona el destino en el mapa.");
        return;
      }

      destinationPoint = destination;
    } else if (!destinationText.trim()) {
      setError("Escribe la dirección del destino.");
      return;
    }

    const payload = {
      origin,
      destination: destinationPoint,
      destinationText: destinationMode === "text" ? destinationText.trim() : "",
    };

    startTransition(async () => {
      try {
        const result = await createTrip(payload);

        if (result.ok) {
          router.push(`/searchrider/watch?id=${result.tripId}`);
        } else {
          setError(result.message);
        }
      } catch (actionError) {
        console.error("Error al crear el viaje:", actionError);
        setError("No pudimos crear el viaje. Inténtalo de nuevo.");
      }
    });
  }

  const isDestinationMap = destinationMode === "map";
  const destinationMapCenter =
    destination ?? origin ?? DEFAULT_MAP_CENTER;
  const originStatusText =
    geoState === "locating"
      ? "Obteniendo tu ubicación..."
      : geoState === "ready"
        ? "Usando tu ubicación actual."
        : originSource === "manual"
          ? "Origen seleccionado en el mapa. Tócalo de nuevo si quieres ajustarlo."
          : "Selecciona tu origen tocando el mapa.";

  return (
    <div className="mx-auto max-w-5xl">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
          Pedir un rider
        </p>
        <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
          Encuentra tu rider.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          Define tu origen y tu destino para buscar al rider disponible más cercano.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <section
            aria-labelledby="search-origin-title"
            className="rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Origen
            </p>
            <h2
              id="search-origin-title"
              className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink"
            >
              ¿Dónde estás?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Obtenemos tu ubicación automáticamente. Si no podemos acceder a ella, elige el
              punto en el mapa.
            </p>

            <div
              aria-live="polite"
              className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted"
            >
              {geoState === "locating" ? (
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-ink/15 border-t-ink"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 rounded-full",
                    geoState === "ready" ? "bg-lime-deep" : "bg-amber-500",
                  )}
                />
              )}
              {originStatusText}
            </div>

            {geoMessage ? (
              <p
                role="status"
                className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"
              >
                {geoMessage}
              </p>
            ) : null}

            <div className="mt-4">
              <MapCanvas
                center={origin ?? DEFAULT_MAP_CENTER}
                zoom={origin ? 15 : DEFAULT_MAP_ZOOM}
                markers={originMarkers}
                onPick={geoState === "unavailable" ? handleOriginPick : undefined}
                ariaLabel="Mapa para seleccionar tu ubicación de origen"
                className="h-64 sm:h-72"
              />
            </div>

            {geoState === "unavailable" ? (
              <button
                type="button"
                onClick={locateUser}
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-ink/15 px-3 text-xs font-semibold text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-soft"
              >
                <IconPin className="h-4 w-4" />
                Reintentar GPS
              </button>
            ) : null}
          </section>

          <section
            aria-labelledby="search-destination-title"
            className="rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Destino
            </p>
            <h2
              id="search-destination-title"
              className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink"
            >
              ¿A dónde vamos?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Puedes elegir un punto en el mapa o escribir la dirección del destino.
            </p>

            <div
              role="group"
              aria-label="Forma de definir el destino"
              className="mt-4 inline-flex rounded-2xl border border-ink/10 bg-cream p-1"
            >
              <button
                type="button"
                aria-pressed={isDestinationMap}
                onClick={() => {
                  setDestinationMode("map");
                  setError(null);
                }}
                className={cn(
                  "h-10 rounded-xl px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
                  isDestinationMap
                    ? "bg-ink text-cream"
                    : "text-muted hover:text-ink",
                )}
              >
                En el mapa
              </button>
              <button
                type="button"
                aria-pressed={!isDestinationMap}
                onClick={() => {
                  setDestinationMode("text");
                  setError(null);
                }}
                className={cn(
                  "h-10 rounded-xl px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30",
                  !isDestinationMap
                    ? "bg-ink text-cream"
                    : "text-muted hover:text-ink",
                )}
              >
                Escribir dirección
              </button>
            </div>

            {isDestinationMap ? (
              <div className="mt-4">
                <MapCanvas
                  center={destinationMapCenter}
                  zoom={destination ? 15 : 14}
                  markers={destinationMarkers}
                  onPick={handleDestinationPick}
                  ariaLabel="Mapa para seleccionar el destino"
                  className="h-64 sm:h-72"
                />
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Toca el mapa para fijar el destino.
                </p>
              </div>
            ) : (
              <div className="mt-4">
                <LoginField
                  id="destination-description"
                  label="Descripción del destino"
                  type="text"
                  value={destinationText}
                  onChange={(event) => {
                    setDestinationText(event.target.value);
                    setError(null);
                  }}
                  placeholder="Ej. Av. Principal, frente a la plaza"
                  autoComplete="off"
                  maxLength={200}
                />
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Al confirmar, ubicaremos esta dirección en el mapa.
                </p>
              </div>
            )}
          </section>
        </div>

        {error ? <FormMessage className="mt-6">{error}</FormMessage> : null}

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="group mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 text-sm font-bold text-cream transition-colors hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creando viaje..." : "Buscar rider"}
          {isPending ? null : (
            <IconArrowRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5" />
          )}
        </button>
      </form>
    </div>
  );
}

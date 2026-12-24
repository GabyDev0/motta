"use server";

import { geocodeAddress } from "@/lib/geocoding";
import {
  formatPointEwkt,
  isValidGeoPoint,
  type GeoPoint,
} from "@/lib/geo";
import { getServerActionUser } from "@/lib/server-auth";
import { logSupabaseError } from "@/lib/supabase-errors";
import { getPassengerTrip } from "@/lib/trip-data";
import {
  RIDE_SERVICE_TYPE,
  SEARCH_MAX_LEVEL,
  type PassengerTrip,
} from "@/lib/trips";
import { isUuid } from "@/lib/uuid";

type CreateTripInput = {
  origin: GeoPoint;
  destination: GeoPoint | null;
  destinationText: string;
};

type CreateTripResult =
  | { ok: true; tripId: string }
  | { ok: false; message: string };

type SearchRiderResult =
  | { ok: true; nriders: number; assigned: boolean }
  | { ok: false; message: string };

type TripAssignmentResult =
  | { ok: true; assigned: boolean }
  | { ok: false; message: string };

type CloseTripResult = { ok: true } | { ok: false; message: string };

function extractNriders(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.max(0, Math.trunc(value));
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, Math.trunc(parsed)) : null;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return 0;
    }

    return extractNriders(value[0]);
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    if ("nriders" in record) {
      return extractNriders(record.nriders);
    }
  }

  return null;
}

function extractTripId(value: unknown): string | null {
  if (typeof value === "string") {
    return isUuid(value) ? value : null;
  }

  if (Array.isArray(value)) {
    return value.length > 0 ? extractTripId(value[0]) : null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    for (const key of ["trip_id", "tripId", "id"]) {
      const candidate = record[key];

      if (isUuid(candidate)) {
        return candidate;
      }
    }

    const values = Object.values(record);

    if (values.length === 1 && isUuid(values[0])) {
      return values[0];
    }
  }

  return null;
}

function coordinateLabel(prefix: string, point: GeoPoint) {
  return `${prefix} (${point.lat.toFixed(5)}, ${point.lng.toFixed(5)})`;
}

async function getTripOrError(
  inputTripId: unknown,
  userId: string,
  supabase: Awaited<ReturnType<typeof getServerActionUser>>["supabase"],
): Promise<
  | { trip: PassengerTrip }
  | { error: Extract<SearchRiderResult, { ok: false }> }
> {
  const tripId = inputTripId;

  if (!isUuid(tripId)) {
    return { error: { ok: false, message: "El viaje no es válido." } };
  }

  try {
    const trip = await getPassengerTrip(supabase, userId, tripId);

    if (!trip) {
      return { error: { ok: false, message: "No encontramos tu viaje." } };
    }

    return { trip };
  } catch (error) {
    logSupabaseError("No se pudo leer active_trips", error);
    return {
      error: {
        ok: false,
        message: "No pudimos comprobar tu viaje. Inténtalo de nuevo.",
      },
    };
  }
}

export async function createTrip(input: CreateTripInput): Promise<CreateTripResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  if (!isValidGeoPoint(input.origin)) {
    return { ok: false, message: "Selecciona una ubicación de origen válida." };
  }

  if (input.destination !== null && !isValidGeoPoint(input.destination)) {
    return { ok: false, message: "Selecciona una ubicación de destino válida." };
  }

  const destinationText = input.destinationText.trim();
  let destination = input.destination;

  if (destinationText.length > 200) {
    return { ok: false, message: "La dirección del destino es demasiado larga." };
  }

  if (!destination) {
    if (!destinationText) {
      return {
        ok: false,
        message: "Selecciona el destino en el mapa o escribe una dirección.",
      };
    }

    try {
      destination = await geocodeAddress(destinationText);
    } catch (error) {
      console.error("No se pudo geocodificar el destino:", error);
      return {
        ok: false,
        message:
          "No pudimos ubicar esa dirección. Selecciona el destino en el mapa o intenta con una dirección más específica.",
      };
    }

    if (!destination) {
      return {
        ok: false,
        message:
          "No pudimos ubicar esa dirección. Selecciona el destino en el mapa o intenta con una dirección más específica.",
      };
    }
  }

  const pickupAddress = coordinateLabel("Origen", input.origin);
  const dropoffAddress =
    destinationText || coordinateLabel("Destino", destination);

  const { data, error } = await supabase.rpc("createtrip", {
    p_pickup_address: pickupAddress,
    p_pickup_loc: formatPointEwkt(input.origin),
    p_dropoff_address: dropoffAddress,
    p_dropoff_loc: formatPointEwkt(destination),
    p_service_type: RIDE_SERVICE_TYPE,
  });

  if (error) {
    logSupabaseError("createtrip", error);
    //console.log(error);
    return {
      ok: false,
      message: "No pudimos crear el viaje. Inténtalo de nuevo.",
    };
  }

  const tripId = extractTripId(data);

  if (!tripId) {
    console.error("createtrip devolvió una respuesta inesperada:", data);
    return {
      ok: false,
      message: "No pudimos obtener el identificador del viaje.",
    };
  }

  return { ok: true, tripId };
}

export async function searchRider(input: {
  tripId: string;
  lvldistance: number;
}): Promise<SearchRiderResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  if (!isUuid(input.tripId)) {
    return { ok: false, message: "El viaje no es válido." };
  }

  if (
    !Number.isInteger(input.lvldistance) ||
    input.lvldistance < 1 ||
    input.lvldistance > SEARCH_MAX_LEVEL
  ) {
    return { ok: false, message: "Nivel de búsqueda no válido." };
  }

  const tripResult = await getTripOrError(input.tripId, userId, supabase);

  if ("error" in tripResult) {
    return tripResult.error;
  }

  if (tripResult.trip.riderId) {
    return { ok: true, nriders: 0, assigned: true };
  }

  const { data, error } = await supabase.rpc("searchrider", {
    p_trip_id: input.tripId,
    p_lvldistance: input.lvldistance,
  });

  if (error) {
    logSupabaseError("searchrider", error);
    console.log(error)
    return {
      ok: false,
      message: "No pudimos iniciar la búsqueda de rider.",
    };
  }

  const nriders = extractNriders(data);

  if (nriders === null) {
    console.error("searchrider devolvió una respuesta inesperada:", data);
    return {
      ok: false,
      message: "No pudimos interpretar la respuesta de búsqueda.",
    };
  }

  return { ok: true, nriders, assigned: false };
}

export async function getTripAssignment(
  inputTripId: string,
): Promise<TripAssignmentResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const tripResult = await getTripOrError(inputTripId, userId, supabase);

  if ("error" in tripResult) {
    return tripResult.error;
  }

  return {
    ok: true,
    assigned: Boolean(tripResult.trip.riderId),
  };
}

export async function closeTrip(inputTripId: string): Promise<CloseTripResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const tripResult = await getTripOrError(inputTripId, userId, supabase);

  if ("error" in tripResult) {
    return tripResult.error;
  }

  const { error } = await supabase.rpc("closetrip", {
    p_trip_id: inputTripId,
  });

  if (error) {
    logSupabaseError("closetrip", error);
    return { ok: false, message: "No pudimos cerrar el viaje." };
  }

  return { ok: true };
}

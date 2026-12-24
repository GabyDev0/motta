"use server";

import {
  formatPointEwkt,
  getRidePriceLabel,
  haversineDistanceKm,
  isValidGeoPoint,
  parseGeographyPoint,
  type GeoPoint,
} from "@/lib/geo";
import {
  RIDER_NOTIFICATION_LIMIT,
  RIDER_NOTIFICATION_WINDOW_MS,
  type RiderNotification,
} from "@/lib/rider-watch";
import { getServerActionUser } from "@/lib/server-auth";
import { logSupabaseError } from "@/lib/supabase-errors";
import { isUuid } from "@/lib/uuid";

type FetchNotificationsResult =
  | {
      ok: true;
      notifications: RiderNotification[];
      warning: string | null;
    }
  | { ok: false; message: string };

type AcceptDeliveryResult =
  | { ok: true; accepted: boolean }
  | { ok: false; message: string };

type PresenceResult = { ok: true } | { ok: false; message: string };

function extractBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.length > 0 ? extractBoolean(value[0]) : null;
  }

  if (typeof value === "string") {
    if (value.toLowerCase() === "true") {
      return true;
    }

    if (value.toLowerCase() === "false") {
      return false;
    }

    return null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;

    for (const key of [
      "acceptdelibery",
      "accept_delibery",
      "accept",
      "success",
      "result",
      "ok",
    ]) {
      if (key in record) {
        return extractBoolean(record[key]);
      }
    }

    const values = Object.values(record);

    if (values.length === 1) {
      return extractBoolean(values[0]);
    }
  }

  return null;
}

function toNullableString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export async function fetchRiderNotifications(): Promise<FetchNotificationsResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const cutoff = new Date(Date.now() - RIDER_NOTIFICATION_WINDOW_MS).toISOString();
  const { data: notificationRows, error: notificationError } = await supabase
    .from("notify_rider")
    .select("trip_id, created_at")
    .eq("rider_id", userId)
    .gte("created_at", cutoff)
    .order("created_at", { ascending: true })
    .limit(RIDER_NOTIFICATION_LIMIT);

  if (notificationError) {
    logSupabaseError("No se pudo leer notify_rider", notificationError);
    return {
      ok: false,
      message: "No pudimos consultar tus notificaciones. Inténtalo de nuevo.",
    };
  }

  const notificationsByTrip = new Map<string, string>();

  for (const row of notificationRows ?? []) {
    if (isUuid(row.trip_id) && !notificationsByTrip.has(row.trip_id)) {
      notificationsByTrip.set(row.trip_id, String(row.created_at ?? ""));
    }
  }

  const tripIds = Array.from(notificationsByTrip.keys());

  if (tripIds.length === 0) {
    return { ok: true, notifications: [], warning: null };
  }

  const { data: tripRows, error: tripError } = await supabase
    .from("active_trips")
    .select(
      "trip_id, pickup_loc, pickup_address, dropoff_loc, dropoff_address",
    )
    .in("trip_id", tripIds);

  if (tripError) {
    logSupabaseError("No se pudo leer active_trips para notificaciones", tripError);
  }

  const tripsById = new Map<string, Record<string, unknown>>();

  for (const trip of tripRows ?? []) {
    if (isUuid(trip.trip_id)) {
      tripsById.set(trip.trip_id, trip as Record<string, unknown>);
    }
  }

  let hasIncompleteLocation = false;
  const notifications: RiderNotification[] = [];

  for (const [tripId, createdAt] of notificationsByTrip.entries()) {
    const trip = tripsById.get(tripId);
    const origin = trip ? parseGeographyPoint(trip.pickup_loc) : null;
    const destination = trip ? parseGeographyPoint(trip.dropoff_loc) : null;

    if (!origin || !destination) {
      hasIncompleteLocation = true;
    }

    const distanceKm =
      origin && destination ? haversineDistanceKm(origin, destination) : null;

    notifications.push({
      tripId,
      createdAt,
      origin,
      destination,
      originAddress: trip ? toNullableString(trip.pickup_address) : null,
      destinationAddress: trip ? toNullableString(trip.dropoff_address) : null,
      distanceKm,
      priceLabel: distanceKm === null ? null : getRidePriceLabel(distanceKm),
    });
  }

  return {
    ok: true,
    notifications,
    warning:
      tripError || hasIncompleteLocation
        ? "No pudimos cargar la ubicación de algunas solicitudes."
        : null,
  };
}

export async function acceptDelivery(inputTripId: string): Promise<AcceptDeliveryResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  if (!isUuid(inputTripId)) {
    return { ok: false, message: "El viaje no es válido." };
  }

  const { data, error } = await supabase.rpc("acceptdelibery", {
    p_trip_id: inputTripId,
  });

  if (error) {
    logSupabaseError("acceptdelibery", error);
    return { ok: false, message: "No pudimos aceptar el viaje. Inténtalo de nuevo." };
  }

  const accepted = extractBoolean(data);

  if (accepted === null) {
    console.error("acceptdelibery devolvió una respuesta inesperada:", data);
    return { ok: false, message: "No pudimos interpretar la respuesta del servidor." };
  }

  return { ok: true, accepted };
}

export async function updateRiderPresence(input: {
  lat: number;
  lng: number;
}): Promise<PresenceResult> {
  const { supabase, userId, claimsError } = await getServerActionUser();

  if (claimsError || !userId) {
    return { ok: false, message: "Tu sesión expiró. Inicia sesión de nuevo." };
  }

  const point: GeoPoint = { lat: input.lat, lng: input.lng };

  if (!isValidGeoPoint(point)) {
    return { ok: false, message: "La ubicación recibida no es válida." };
  }

  const { error } = await supabase.from("user_locations").upsert(
    {
      user_id: userId,
      gps: formatPointEwkt(point),
      is_rider: true,
      last_update: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) {
    logSupabaseError("No se pudo actualizar user_locations", error);
    return {
      ok: false,
      message: "No pudimos actualizar tu ubicación. Inténtalo de nuevo.",
    };
  }

  return { ok: true };
}

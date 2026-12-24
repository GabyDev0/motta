import type { ServerSupabaseClient } from "@/lib/server-auth";
import {
  isTripStatus,
  type PassengerTrip,
} from "@/lib/trips";

export async function getPassengerTrip(
  supabase: ServerSupabaseClient,
  userId: string,
  tripId: string,
): Promise<PassengerTrip | null> {
  const { data, error } = await supabase
    .from("active_trips")
    .select("trip_id, passenger_id, userid_rider, status")
    .eq("trip_id", tripId)
    .eq("passenger_id", userId)
    .maybeSingle();
  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  if (!isTripStatus(data.status)) {
    throw new Error(`Estado de viaje inválido: ${String(data.status)}`);
  }

  return {
    tripId: data.trip_id,
    passengerId: data.passenger_id,
    riderId: data.userid_rider ?? null,
    status: data.status,
  };
}

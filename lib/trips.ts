export const RIDE_SERVICE_TYPE = "Ride" as const;
export const SEARCH_MAX_LEVEL = 3;
export const SEARCH_LEVEL_WAIT_MS = 20_000;
export const SEARCH_POLL_INTERVAL_MS = 2_000;

export const TRIP_STATUSES = [
  "Searching",
  "Assigned",
  "RiderArriving",
  "InProgress",
] as const;

export type TripStatus = (typeof TRIP_STATUSES)[number];

export type PassengerTrip = {
  tripId: string;
  passengerId: string;
  riderId: string | null;
  status: TripStatus;
};

export function isTripStatus(value: unknown): value is TripStatus {
  return (
    typeof value === "string" &&
    (TRIP_STATUSES as readonly string[]).includes(value)
  );
}

import type { GeoPoint } from "@/lib/geo";

export const RIDER_NOTIFICATION_WINDOW_MS = 25_000;
export const RIDER_NOTIFICATION_POLL_MS = 10_000;
export const RIDER_PRESENCE_INTERVAL_MS = 2 * 60 * 1000;
export const RIDER_NOTIFICATION_LIMIT = 50;

export type RiderNotification = {
  tripId: string;
  createdAt: string;
  origin: GeoPoint | null;
  destination: GeoPoint | null;
  originAddress: string | null;
  destinationAddress: string | null;
  distanceKm: number | null;
  priceLabel: string | null;
};

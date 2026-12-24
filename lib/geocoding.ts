import { isValidGeoPoint, type GeoPoint } from "@/lib/geo";

const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";
const NOMINATIM_USER_AGENT = "MottaApp/1.0 (Next.js)";

export async function geocodeAddress(query: string): Promise<GeoPoint | null> {
  const trimmed = query.trim();

  if (!trimmed) {
    return null;
  }

  const url = new URL(NOMINATIM_SEARCH_URL);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("q", trimmed);
  url.searchParams.set("limit", "1");
  url.searchParams.set("addressdetails", "0");
  url.searchParams.set("accept-language", "es");

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Accept-Language": "es",
      "User-Agent": NOMINATIM_USER_AGENT,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`No se pudo geocodificar la dirección (${response.status}).`);
  }

  const results: unknown = await response.json();

  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }

  const first = results[0];

  if (!first || typeof first !== "object") {
    return null;
  }

  const result = first as { lat?: unknown; lon?: unknown };
  const point = {
    lat: Number(result.lat),
    lng: Number(result.lon),
  };

  return isValidGeoPoint(point) ? point : null;
}

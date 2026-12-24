export type GeoPoint = {
  lat: number;
  lng: number;
};

export const DEFAULT_MAP_CENTER: GeoPoint = {
  lat: 11.39451,
  lng: -69.67919,
};

export const DEFAULT_MAP_ZOOM = 13;
export const RIDE_PRICE_DISTANCE_KM = 2.5;

function toValidPoint(lat: unknown, lng: unknown): GeoPoint | null {
  if (typeof lat !== "number" || typeof lng !== "number") {
    return null;
  }

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }

  return { lat, lng };
}

export function isValidGeoPoint(value: unknown): value is GeoPoint {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as { lat?: unknown; lng?: unknown };
  return toValidPoint(candidate.lat, candidate.lng) !== null;
}

export function formatPointEwkt(point: GeoPoint) {
  return `SRID=4326;POINT(${point.lng} ${point.lat})`;
}

function parseEwkbPoint(hex: string): GeoPoint | null {
  const normalized = hex.replace(/^\\x/i, "");

  if (normalized.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(normalized)) {
    return null;
  }

  const bytes = new Uint8Array(normalized.length / 2);

  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(normalized.slice(index * 2, index * 2 + 2), 16);
  }

  if (bytes.length < 21) {
    return null;
  }

  const view = new DataView(bytes.buffer);
  const endianByte = view.getUint8(0);

  if (endianByte !== 0 && endianByte !== 1) {
    return null;
  }

  const littleEndian = endianByte === 1;
  const type = view.getUint32(1, littleEndian);
  const baseType = type & 0x0fffffff;

  if (baseType !== 1) {
    return null;
  }

  let offset = 5;

  if (type & 0x20000000) {
    offset += 4;
  }

  if (bytes.length < offset + 16) {
    return null;
  }

  const lng = view.getFloat64(offset, littleEndian);
  const lat = view.getFloat64(offset + 8, littleEndian);

  return toValidPoint(lat, lng);
}

function pointFromCoordinates(coordinates: unknown): GeoPoint | null {
  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return null;
  }

  const lng = Number(coordinates[0]);
  const lat = Number(coordinates[1]);

  return toValidPoint(lat, lng);
}

function parseGeoJsonLike(value: unknown): GeoPoint | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const record = value as Record<string, unknown>;

  if ("geometry" in record) {
    return parseGeoJsonLike(record.geometry);
  }

  if (record.type === "Point" && "coordinates" in record) {
    return pointFromCoordinates(record.coordinates);
  }

  if ("coordinates" in record) {
    return pointFromCoordinates(record.coordinates);
  }

  if (typeof record.lat === "number" && typeof record.lng === "number") {
    return toValidPoint(record.lat, record.lng);
  }

  if (typeof record.latitude === "number" && typeof record.longitude === "number") {
    return toValidPoint(record.latitude, record.longitude);
  }

  return null;
}

export function parseGeographyPoint(value: unknown): GeoPoint | null {
  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) {
      return null;
    }

    if (trimmed.startsWith("{")) {
      try {
        return parseGeoJsonLike(JSON.parse(trimmed));
      } catch {
        return null;
      }
    }

    const wktMatch = trimmed.match(
      /^(?:SRID=\d+;)?\s*POINT(?:\s+Z|\s+M|\s+ZM)?\s*\(\s*(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\s+(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)(?:\s+-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)*\s*\)$/i,
    );

    if (wktMatch) {
      return toValidPoint(Number(wktMatch[2]), Number(wktMatch[1]));
    }

    if (/^\s*(?:\\x)?[0-9a-f]+\s*$/i.test(trimmed)) {
      return parseEwkbPoint(trimmed);
    }

    return null;
  }

  return parseGeoJsonLike(value);
}

export function haversineDistanceKm(a: GeoPoint, b: GeoPoint) {
  const earthRadiusKm = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latDelta = toRadians(b.lat - a.lat);
  const lngDelta = toRadians(b.lng - a.lng);
  const latA = toRadians(a.lat);
  const latB = toRadians(b.lat);

  const haversine =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(latA) * Math.cos(latB) * Math.sin(lngDelta / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

export function getRidePriceLabel(distanceKm: number) {
  return distanceKm > RIDE_PRICE_DISTANCE_KM ? "precio a decidir" : "1$";
}

export function formatDistanceKm(distanceKm: number) {
  return `${distanceKm.toFixed(1)} km`;
}

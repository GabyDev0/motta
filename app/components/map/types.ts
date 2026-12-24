import type { GeoPoint } from "@/lib/geo";

export type MapMarkerTone = "origin" | "destination" | "rider";

export type MapMarker = {
  id: string;
  position: GeoPoint;
  label: string;
  tone?: MapMarkerTone;
};

export type MapCanvasProps = {
  center: GeoPoint;
  zoom?: number;
  markers?: MapMarker[];
  onPick?: (point: GeoPoint) => void;
  ariaLabel?: string;
  className?: string;
};

export type MapCanvasInnerProps = Omit<MapCanvasProps, "className">;

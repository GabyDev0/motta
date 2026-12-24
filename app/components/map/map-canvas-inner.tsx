"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { cn } from "@/lib/cn";
import type {
  MapCanvasInnerProps,
  MapMarker,
  MapMarkerTone,
} from "@components/map/types";

const EMPTY_MARKERS: MapMarker[] = [];

const MARKER_STYLES: Record<
  MapMarkerTone,
  { color: string; fillColor: string }
> = {
  origin: {
    color: "#0a1410",
    fillColor: "#c9f53f",
  },
  destination: {
    color: "#c9f53f",
    fillColor: "#0a1410",
  },
  rider: {
    color: "#c9f53f",
    fillColor: "#0a1410",
  },
};

export default function MapCanvasInner({
  center,
  zoom,
  markers,
  onPick,
  ariaLabel,
}: MapCanvasInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const onPickRef = useRef(onPick);
  const initialCenterRef = useRef(center);
  const initialZoomRef = useRef(zoom);
  const markersToRender = markers ?? EMPTY_MARKERS;

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const map = L.map(container, {
      center: [initialCenterRef.current.lat, initialCenterRef.current.lng],
      zoom: initialZoomRef.current ?? 14,
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);

    map.on("click", (event: L.LeafletMouseEvent) => {
      if (!onPickRef.current) {
        return;
      }

      onPickRef.current({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    });

    const timeoutId = window.setTimeout(() => map.invalidateSize(), 0);

    return () => {
      window.clearTimeout(timeoutId);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) {
      return;
    }

    map.setView(
      [center.lat, center.lng],
      zoom ?? map.getZoom(),
      { animate: false },
    );
  }, [center.lat, center.lng, zoom]);

  useEffect(() => {
    const layer = markersLayerRef.current;

    if (!layer) {
      return;
    }

    layer.clearLayers();

    markersToRender.forEach((marker) => {
      const tone = marker.tone ?? "origin";
      const style = MARKER_STYLES[tone];
      const markerLayer = L.circleMarker(
        [marker.position.lat, marker.position.lng],
        {
          radius: 9,
          color: style.color,
          fillColor: style.fillColor,
          fillOpacity: 1,
          weight: 3,
        },
      ).addTo(layer);

      if (marker.label) {
        markerLayer.bindTooltip(marker.label, {
          direction: "top",
          offset: L.point(0, -8),
        });
      }
    });
  }, [markersToRender]);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label={ariaLabel ?? "Mapa"}
      className={cn("h-full w-full", onPick ? "cursor-crosshair" : undefined)}
    />
  );
}

"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/cn";
import type { MapCanvasProps } from "@components/map/types";

const MapCanvasInner = dynamic(() => import("@components/map/map-canvas-inner"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-ink/5" />,
});

export default function MapCanvas({ className = "h-64", ...props }: MapCanvasProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-ink/10 bg-cream",
        className,
      )}
    >
      <MapCanvasInner {...props} />
    </div>
  );
}

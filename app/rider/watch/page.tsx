import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import RiderWatchContent from "@components/rider/rider-watch-content";

export const metadata: Metadata = {
  title: "Solicitudes de rider",
  description: "Recibe y responde solicitudes de viaje como rider de Motta.",
};

export default function RiderWatchPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <RiderWatchContent />
    </Suspense>
  );
}

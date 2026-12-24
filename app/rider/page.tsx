import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import RiderContent from "@components/rider/rider-content";

export const metadata: Metadata = {
  title: "Mi cuenta de rider",
  description: "Consulta los datos de tu moto y tu actividad como rider.",
};

export default function RiderPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <RiderContent />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import RiderVerifyContent from "@components/rider/rider-verify-content";

export const metadata: Metadata = {
  title: "Verificar rider",
  description: "Envía tus datos y los de tu moto para convertirte en rider de Motta.",
};

export default function RiderVerifyPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <RiderVerifyContent />
    </Suspense>
  );
}

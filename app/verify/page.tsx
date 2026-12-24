import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import VerifyContent from "@components/verify/verify-content";

export const metadata: Metadata = {
  title: "Verificar identidad",
  description: "Verifica tu identidad para poder pedir un rider en Motta.",
};

export default function VerifyPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <VerifyContent />
    </Suspense>
  );
}

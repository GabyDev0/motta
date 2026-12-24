import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import VerifyPhoneContent from "@components/verify/verify-phone-content";

export const metadata: Metadata = {
  title: "Verificar teléfono",
  description: "Registra o cambia tu teléfono para continuar con la verificación de tu identidad.",
};

export default function VerifyPhonePage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <VerifyPhoneContent />
    </Suspense>
  );
}

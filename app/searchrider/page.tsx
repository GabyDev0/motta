import type { Metadata } from "next";
import { Suspense } from "react";
import AppLoading from "@components/app/app-loading";
import SearchRiderContent from "@components/searchrider/searchrider-content";

export const metadata: Metadata = {
  title: "Pedir un rider",
  description: "Define tu origen y destino para buscar un rider disponible en Motta.",
};

export default function SearchRiderPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <SearchRiderContent />
    </Suspense>
  );
}

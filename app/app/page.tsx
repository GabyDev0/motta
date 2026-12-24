import type { Metadata } from "next";
import { Suspense } from "react";
import AppHome from "@components/app/app-home";
import AppLoading from "@components/app/app-loading";

export const metadata: Metadata = {
  title: "Inicio",
  description: "Pide un rider y gestiona tu cuenta de Motta.",
};

export default function AppPage() {
  return (
    <Suspense fallback={<AppLoading />}>
      <AppHome />
    </Suspense>
  );
}

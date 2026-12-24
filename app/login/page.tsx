import type { Metadata } from "next";
import { Suspense } from "react";
import LoginAside from "@components/login/login-aside";
import LoginPanel from "@components/login/login-panel";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description:
    "Inicia sesión en Motta para pedir un traslado o envío urbano y coordinar directo con el motorizado más cercano.",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="grid min-h-dvh bg-cream lg:grid-cols-[1.04fr_0.96fr]">
      <LoginAside />
      <Suspense fallback={<LoginPanel />}>
        <LoginPanelWithSearchParams searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LoginPanelWithSearchParams({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  return <LoginPanel oauthError={error === "oauth"} />;
}

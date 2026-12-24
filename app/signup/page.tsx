import type { Metadata } from "next";
import LoginAside from "@components/login/login-aside";
import SignupPanel from "@components/signup/signup-panel";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Crea tu cuenta en Motta para pedir traslados y envíos urbanos y coordinar directo con el motorizado más cercano.",
};

export default function SignupPage() {
  return (
    <div className="grid min-h-dvh bg-cream lg:grid-cols-[1.04fr_0.96fr]">
      <LoginAside />
      <SignupPanel />
    </div>
  );
}

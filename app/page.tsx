import type { Metadata } from "next";
import Benefits from "@components/page/benefits";
import Comparison from "@components/page/comparison";
import CtaBanner from "@components/page/cta-banner";
import Faq from "@components/page/faq";
import Hero from "@components/page/hero";
import HowItWorks from "@components/page/how-it-works";
import RiderSection from "@components/page/rider-section";
import SiteFooter from "@components/page/site-footer";
import SiteHeader from "@components/page/site-header";

export const metadata: Metadata = {
  title: "Movilidad y delivery urbano directo",
  description:
    "Motta conecta tu traslado o envío con el motorizado más cercano. Coordinan por WhatsApp, pagas directo y sabes cuánto cuesta antes de pedir.",
};

// La redirección de usuarios con sesión activa hacia /app se resuelve en
// proxy.ts, antes de renderizar, para que esta portada pueda ser estática.
export default function Home() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      <SiteHeader />
      <main>
        <Hero />
        <HowItWorks />
        <Benefits />
        <RiderSection />
        <Comparison />
        <Faq />
        <CtaBanner />
      </main>
      <SiteFooter />
    </div>
  );
}

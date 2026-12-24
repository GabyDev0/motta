import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Motta",
    template: "%s | Motta",
  },
  description:
    "Motta conecta tu traslado o envío urbano con el motorizado disponible más cercano. Coordinan directo por WhatsApp, pagas directo y conoces la tarifa antes de pedir.",
};

export const viewport: Viewport = {
  themeColor: "#f4f1e7",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.variable} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-cream font-sans text-ink antialiased">{children}</body>
    </html>
  );
}

import Container from "@components/container";
import CtaLink from "@components/cta-link";
import Logo from "@components/logo";

const FOOTER_LINKS = [
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "Beneficios", href: "#beneficios" },
  { label: "Motorizados", href: "#motorizados" },
  { label: "Comparativa", href: "#comparativa" },
  { label: "Preguntas", href: "#preguntas" },
];

export default function SiteFooter() {
  return (
    <footer className="bg-ink text-cream">
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo tone="light" />
            <p className="mt-4 text-sm leading-relaxed text-cream/70">
              Movilidad y delivery urbano directo. Tú pides, Motta te conecta con el motorizado más
              cercano y ambos coordinan por WhatsApp.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-cream/10 px-3 py-1.5 text-xs text-cream/60">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              Pago directo, sin retenciones
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cream/50">Explora</p>
            <ul className="mt-4 space-y-3">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-cream/70 transition-colors hover:text-lime"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cream/50">Empieza</p>
            <p className="mt-4 text-sm leading-relaxed text-cream/70">
              Crea tu cuenta para pedir tu próximo traslado o envío.
            </p>
            <CtaLink href="/signup" variant="lime" size="md" className="mt-5">
              Regístrate
            </CtaLink>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Motta. Todos los derechos reservados.</p>
          <p>Hecho para mover la ciudad.</p>
        </div>
      </Container>
    </footer>
  );
}

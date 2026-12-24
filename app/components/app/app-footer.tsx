import Container from "@components/container";

export default function AppFooter() {
  return (
    <footer className="border-t border-ink/10 bg-cream">
      <Container className="flex flex-col gap-1 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Motta. Hecho para mover la ciudad.</p>
        <p>Pago directo, sin retenciones.</p>
      </Container>
    </footer>
  );
}

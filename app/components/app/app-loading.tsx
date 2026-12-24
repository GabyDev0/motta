import Logo from "@components/logo";

export default function AppLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-5 text-ink">
      <div className="flex flex-col items-center gap-5">
        <Logo href="/app" />
        <div role="status" aria-live="polite" className="flex flex-col items-center gap-3">
          <span
            aria-hidden="true"
            className="h-5 w-5 animate-spin rounded-full border-2 border-ink/15 border-t-ink"
          />
          <p className="text-sm text-muted">Cargando tu cuenta...</p>
        </div>
      </div>
    </div>
  );
}

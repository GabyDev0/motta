import { IconGoogle } from "@components/icons";

type GoogleButtonProps = {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
};

export default function GoogleButton({
  onClick,
  label = "Continuar con Google",
  disabled = false,
}: GoogleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-ink/15 bg-white px-5 text-sm font-semibold text-ink shadow-sm transition-colors hover:border-ink/30 hover:bg-cream-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-60"
    >
      <IconGoogle className="h-5 w-5" />
      {label}
    </button>
  );
}

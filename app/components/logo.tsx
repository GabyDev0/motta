import Link from "next/link";
import { cn } from "@/lib/cn";

type LogoProps = {
  tone?: "dark" | "light";
  href?: string;
  className?: string;
  onNavigate?: () => void;
};

export default function Logo({
  tone = "dark",
  href = "/",
  className,
  onNavigate,
}: LogoProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label="Motta, ir al inicio"
      className={cn("inline-flex items-center gap-2.5 rounded-xl", className)}
    >
      <span
        className={cn(
          "grid h-9 w-9 place-items-center rounded-xl",
          tone === "light" ? "bg-lime text-ink" : "bg-ink text-lime",
        )}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M6 24V9l10 10L26 9v15"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={cn(
          "text-xl font-extrabold tracking-[-0.05em]",
          tone === "light" ? "text-cream" : "text-ink",
        )}
      >
        Motta
      </span>
    </Link>
  );
}

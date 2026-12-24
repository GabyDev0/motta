import { cn } from "@/lib/cn";

export const NAV_ITEMS = [
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "Beneficios", href: "#beneficios" },
  { label: "Motorizados", href: "#motorizados" },
  { label: "Preguntas", href: "#preguntas" },
] as const;

type MenuProps = {
  orientation?: "horizontal" | "vertical";
  ariaLabel?: string;
  className?: string;
  onNavigate?: () => void;
};

export default function Menu({
  orientation = "horizontal",
  ariaLabel = "Navegación principal",
  className,
  onNavigate,
}: MenuProps) {
  const isVertical = orientation === "vertical";

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ul className={cn("flex", isVertical ? "flex-col gap-1" : "items-center gap-1")}>
        {NAV_ITEMS.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "font-medium transition-colors",
                isVertical
                  ? "flex items-center justify-between rounded-2xl px-4 py-3 text-base text-ink hover:bg-ink/5"
                  : "rounded-full px-4 py-2 text-sm text-ink/70 hover:bg-ink/5 hover:text-ink",
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

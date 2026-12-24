import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const isDark = tone === "dark";

  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow ? (
        <p
          className={cn(
            "mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]",
            isDark ? "text-lime" : "text-muted",
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", isDark ? "bg-lime" : "bg-lime-deep")} />
          {eyebrow}
        </p>
      ) : null}

      <h2
        className={cn(
          "text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-4xl lg:text-[2.75rem]",
          isDark ? "text-cream" : "text-ink",
        )}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            isDark ? "text-cream/70" : "text-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

import type { MouseEventHandler, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type CtaLinkProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "lime" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

const VARIANTS = {
  primary: "bg-ink text-cream hover:bg-ink-soft",
  lime: "bg-lime text-ink hover:bg-lime-deep",
  outline: "border border-ink/20 text-ink hover:border-ink/40 hover:bg-ink/5",
} as const;

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-sm sm:text-base",
} as const;

export default function CtaLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  onClick,
}: CtaLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-cream",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
    >
      {children}
    </Link>
  );
}

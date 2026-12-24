import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type LoginFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className"> & {
  id: string;
  label: string;
  trailing?: ReactNode;
  className?: string;
};

export default function LoginField({
  id,
  label,
  trailing,
  className,
  ...inputProps
}: LoginFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-ink/70"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={cn(
            "h-12 w-full rounded-2xl border border-ink/15 bg-white px-4 text-base text-ink shadow-sm outline-none transition-colors placeholder:text-muted/60 focus:border-ink focus:ring-4 focus:ring-lime/40",
            trailing ? "pr-14" : undefined,
            className,
          )}
          {...inputProps}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>
        ) : null}
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type FormMessageProps = {
  tone?: "error" | "success";
  children: ReactNode;
  className?: string;
};

export default function FormMessage({
  tone = "error",
  children,
  className,
}: FormMessageProps) {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed",
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-lime-deep/40 bg-lime/25 text-ink",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
          isError ? "bg-red-500" : "bg-lime-deep",
        )}
      />
      <p>{children}</p>
    </div>
  );
}

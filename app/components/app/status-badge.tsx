import type { ProfileStatus } from "@/lib/profile";
import { cn } from "@/lib/cn";

const STATUS_META: Record<
  ProfileStatus,
  { label: string; tone: string; dot: string }
> = {
  Active: {
    label: "Activa",
    tone: "border-lime-deep/50 bg-lime/30 text-ink",
    dot: "bg-lime-deep",
  },
  PendingVerification: {
    label: "Pendiente de verificación",
    tone: "border-amber-300 bg-amber-50 text-amber-900",
    dot: "bg-amber-500",
  },
  Suspended: {
    label: "Suspendida",
    tone: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
  Blocked: {
    label: "Bloqueada",
    tone: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};

type StatusBadgeProps = {
  status: ProfileStatus;
  className?: string;
};

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em]",
        meta.tone,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

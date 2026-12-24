import type { UserProfile } from "@/lib/profile";
import StatusBadge from "@components/app/status-badge";
import UserAvatar from "@components/app/user-avatar";
import { IconMail, IconPhone } from "@components/icons";

const DATE_FORMATTER = new Intl.DateTimeFormat("es-VE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMATTER.format(date);
}

type ProfileCardProps = {
  profile: UserProfile;
  email: string;
};

export default function ProfileCard({ profile, email }: ProfileCardProps) {
  return (
    <article className="flex h-full flex-col rounded-[2rem] border border-ink/10 bg-cream-soft p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <UserAvatar
          src={profile.avatarUrl}
          name={profile.fullName}
          className="h-20 w-20 sm:h-24 sm:w-24"
        />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Tu perfil</p>
          <h2 className="mt-2 break-words text-2xl font-extrabold tracking-[-0.03em] text-ink">
            {profile.fullName ?? "Sin nombre"}
          </h2>
          <StatusBadge status={profile.status} className="mt-3" />
        </div>
      </div>

      <dl className="mt-6 divide-y divide-ink/10 border-t border-ink/10 text-sm">
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="flex shrink-0 items-center gap-2 text-muted">
            <IconMail className="h-4 w-4" />
            Correo
          </dt>
          <dd className="min-w-0 break-all text-right font-semibold text-ink">
            {email || "Sin correo"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="flex shrink-0 items-center gap-2 text-muted">
            <IconPhone className="h-4 w-4" />
            Teléfono
          </dt>
          <dd className="text-right font-semibold text-ink">
            {profile.phone ?? "Sin teléfono"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-muted">Última actualización</dt>
          <dd className="text-right font-semibold text-ink">{formatDate(profile.updatedAt)}</dd>
        </div>
      </dl>
    </article>
  );
}

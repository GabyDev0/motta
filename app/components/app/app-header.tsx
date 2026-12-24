import Container from "@components/container";
import Logo from "@components/logo";
import StatusBadge from "@components/app/status-badge";
import UserMenu from "@components/app/user-menu";
import type { ProfileStatus } from "@/lib/profile";

type AppHeaderProps = {
  fullName: string | null;
  avatarUrl: string | null;
  email: string;
  status?: ProfileStatus;
};

export default function AppHeader({ fullName, avatarUrl, email, status }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/85 backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-4 sm:h-20">
        <Logo href="/app" />
        <div className="flex items-center gap-3">
          {status ? (
            <span className="hidden md:inline-flex">
              <StatusBadge status={status} />
            </span>
          ) : null}
          <UserMenu
            fullName={fullName}
            avatarUrl={avatarUrl}
            email={email}
            status={status}
          />
        </div>
      </Container>
    </header>
  );
}

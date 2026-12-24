import type { ReactNode } from "react";
import Container from "@components/container";
import AppFooter from "@components/app/app-footer";
import AppHeader from "@components/app/app-header";
import ProfileError from "@components/app/profile-error";
import type { UserProfile } from "@/lib/profile";

type AppShellProps = {
  profile: UserProfile | null;
  email: string;
  children?: ReactNode;
};

export default function AppShell({ profile, email, children }: AppShellProps) {
  if (!profile) {
    return (
      <div className="min-h-dvh bg-cream text-ink">
        <AppHeader fullName={null} avatarUrl={null} email={email} />
        <ProfileError />
        <AppFooter />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppHeader
        fullName={profile.fullName}
        avatarUrl={profile.avatarUrl}
        email={email}
        status={profile.status}
      />

      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-lime/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-lime/15 blur-3xl"
        />

        <Container className="relative pb-16 pt-10 sm:pt-14 lg:pb-20 lg:pt-16">
          {children}
        </Container>
      </main>

      <AppFooter />
    </div>
  );
}

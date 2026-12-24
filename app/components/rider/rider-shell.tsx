import type { ReactNode } from "react";
import AppShell from "@components/app/app-shell";
import type { UserProfile } from "@/lib/profile";

type RiderShellProps = {
  profile: UserProfile | null;
  email: string;
  children?: ReactNode;
};

export default function RiderShell({ profile, email, children }: RiderShellProps) {
  return (
    <AppShell profile={profile} email={email}>
      {children}
    </AppShell>
  );
}

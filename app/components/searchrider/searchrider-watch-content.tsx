import AccountStatusNotice from "@components/app/account-status-notice";
import AppShell from "@components/app/app-shell";
import SearchRiderWatch from "@components/searchrider/searchrider-watch";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";

type SearchRiderWatchContentProps = {
  tripId?: string;
};

export default async function SearchRiderWatchContent({
  tripId,
}: SearchRiderWatchContentProps) {
  const session = await getAppSession();
  let profile: UserProfile | null = null;

  try {
    profile = await getOrCreateUserProfile(session.userId);
  } catch (error) {
    console.error("No se pudo cargar el perfil de username:", error);
  }

  if (!profile) {
    return <AppShell profile={null} email={session.email} />;
  }

  if (profile.status !== "Active") {
    return (
      <AppShell profile={profile} email={session.email}>
        <AccountStatusNotice status={profile.status} />
      </AppShell>
    );
  }

  return (
    <AppShell profile={profile} email={session.email}>
      <SearchRiderWatch tripId={tripId ?? null} />
    </AppShell>
  );
}

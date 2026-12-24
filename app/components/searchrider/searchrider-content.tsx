import AccountStatusNotice from "@components/app/account-status-notice";
import AppShell from "@components/app/app-shell";
import SearchRiderForm from "@components/searchrider/searchrider-form";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";

export default async function SearchRiderContent() {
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
      <SearchRiderForm />
    </AppShell>
  );
}

import AppFooter from "@components/app/app-footer";
import AppHeader from "@components/app/app-header";
import BlockedState from "@components/app/blocked-state";
import Dashboard from "@components/app/dashboard";
import ProfileError from "@components/app/profile-error";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";

export default async function AppHome() {
  const session = await getAppSession();
  let profile: UserProfile | null = null;

  try {
    profile = await getOrCreateUserProfile(session.userId);
  } catch (error) {
    console.error("No se pudo cargar el perfil de username:", error);
  }

  if (!profile) {
    return (
      <div className="min-h-dvh bg-cream text-ink">
        <AppHeader fullName={null} avatarUrl={null} email={session.email} />
        <ProfileError />
        <AppFooter />
      </div>
    );
  }

  const isRestricted = profile.status === "Suspended" || profile.status === "Blocked";

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppHeader
        fullName={profile.fullName}
        avatarUrl={profile.avatarUrl}
        email={session.email}
        status={profile.status}
      />
      {isRestricted ? (
        <BlockedState profile={profile} />
      ) : (
        <Dashboard profile={profile} email={session.email} />
      )}
      <AppFooter />
    </div>
  );
}

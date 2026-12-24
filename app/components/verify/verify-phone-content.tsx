import { redirect } from "next/navigation";
import Container from "@components/container";
import AppFooter from "@components/app/app-footer";
import AppHeader from "@components/app/app-header";
import ProfileError from "@components/app/profile-error";
import PhoneUpdateForm from "@components/verify/phone-update-form";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";

export default async function VerifyPhoneContent() {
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

  if (profile.status === "Suspended" || profile.status === "Blocked") {
    redirect("/app");
  }

  return (
    <div className="min-h-dvh bg-cream text-ink">
      <AppHeader
        fullName={profile.fullName}
        avatarUrl={profile.avatarUrl}
        email={session.email}
        status={profile.status}
      />

      <main className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-lime/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-lime/15 blur-3xl"
        />

        <Container className="relative flex items-center justify-center py-16 sm:py-24">
          <PhoneUpdateForm currentPhone={profile.phone} />
        </Container>
      </main>

      <AppFooter />
    </div>
  );
}

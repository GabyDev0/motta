import { redirect } from "next/navigation";
import Container from "@components/container";
import AppFooter from "@components/app/app-footer";
import AppHeader from "@components/app/app-header";
import ProfileError from "@components/app/profile-error";
import VerifyCompleted from "@components/verify/verify-completed";
import VerifyError from "@components/verify/verify-error";
import VerifyForm from "@components/verify/verify-form";
import VerifyPending from "@components/verify/verify-pending";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function VerifyContent() {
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

  // Para este paso solo importa si phone está vacío; phone_verify no se evalúa.
  if (!profile.phone) {
    redirect("/verify/phone");
  }

  if (profile.status === "Suspended" || profile.status === "Blocked") {
    redirect("/app");
  }

  const supabase = await createSupabaseServerClient();
  const { data: pendingData, error: pendingError } = await supabase.rpc("is_pending_verify");
  const isResolved = pendingData === true || pendingData === false;

  if (pendingError) {
    console.error("No se pudo comprobar la verificación pendiente:", pendingError);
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
          className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-lime/15 blur-3xl"
        />

        <Container className="relative pb-16 pt-10 sm:pt-14 lg:pb-20 lg:pt-16">
          {pendingError || !isResolved ? (
            <VerifyError message="No pudimos comprobar el estado de tu verificación. Inténtalo de nuevo en unos minutos." />
          ) : pendingData ? (
            <VerifyPending />
          ) : profile.status === "Active" ? (
            <VerifyCompleted />
          ) : (
            <VerifyForm />
          )}
        </Container>
      </main>

      <AppFooter />
    </div>
  );
}

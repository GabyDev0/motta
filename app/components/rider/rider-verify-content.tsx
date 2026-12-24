import { redirect } from "next/navigation";
import RiderError from "@components/rider/rider-error";
import RiderPending from "@components/rider/rider-pending";
import RiderShell from "@components/rider/rider-shell";
import RiderVerifyForm from "@components/rider/rider-verify-form";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";
import { getCurrentRider, type CurrentRider } from "@/lib/riders";

export default async function RiderVerifyContent() {
  const session = await getAppSession();
  let profile: UserProfile | null = null;

  try {
    profile = await getOrCreateUserProfile(session.userId);
  } catch (error) {
    console.error("No se pudo cargar el perfil de username:", error);
  }

  if (!profile) {
    return <RiderShell profile={null} email={session.email} />;
  }

  if (profile.status === "Suspended" || profile.status === "Blocked") {
    redirect("/app");
  }

  if (profile.status !== "Active") {
    redirect("/verify");
  }

  let rider: CurrentRider | null = null;
  let riderError = false;

  try {
    rider = await getCurrentRider(session.userId);
  } catch (error) {
    console.error("No se pudo consultar la tabla riders:", error);
    riderError = true;
  }

  if (riderError) {
    return (
      <RiderShell profile={profile} email={session.email}>
        <RiderError retryHref="/rider/verify" />
      </RiderShell>
    );
  }

  if (rider) {
    if (rider.status === "PendingVerification") {
      return (
        <RiderShell profile={profile} email={session.email}>
          <RiderPending />
        </RiderShell>
      );
    }

    redirect("/rider");
  }

  return (
    <RiderShell profile={profile} email={session.email}>
      <RiderVerifyForm />
    </RiderShell>
  );
}

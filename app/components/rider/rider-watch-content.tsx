import { redirect } from "next/navigation";
import RiderError from "@components/rider/rider-error";
import RiderShell from "@components/rider/rider-shell";
import RiderWatchPanel from "@components/rider/rider-watch-panel";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";
import { getCurrentRider, type CurrentRider } from "@/lib/riders";

export default async function RiderWatchContent() {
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
        <RiderError retryHref="/rider/watch" />
      </RiderShell>
    );
  }

  if (!rider || profile.status !== "Active" || rider.status !== "Active") {
    redirect("/rider");
  }

  return (
    <RiderShell profile={profile} email={session.email}>
      <RiderWatchPanel />
    </RiderShell>
  );
}

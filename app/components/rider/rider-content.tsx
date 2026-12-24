import AccountStatusNotice from "@components/app/account-status-notice";
import RiderDashboard from "@components/rider/rider-dashboard";
import RiderError from "@components/rider/rider-error";
import RiderNotRegistered from "@components/rider/rider-not-registered";
import RiderPending from "@components/rider/rider-pending";
import RiderRestricted from "@components/rider/rider-restricted";
import RiderShell from "@components/rider/rider-shell";
import { getAppSession } from "@/lib/app-session";
import { getOrCreateUserProfile, type UserProfile } from "@/lib/profile";
import { getCurrentRider, type CurrentRider } from "@/lib/riders";

export default async function RiderContent() {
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
        <RiderError />
      </RiderShell>
    );
  }

  if (!rider) {
    return (
      <RiderShell profile={profile} email={session.email}>
        <RiderNotRegistered />
      </RiderShell>
    );
  }

  if (profile.status !== "Active") {
    return (
      <RiderShell profile={profile} email={session.email}>
        <AccountStatusNotice status={profile.status} />
      </RiderShell>
    );
  }

  if (rider.status === "Suspended") {
    return (
      <RiderShell profile={profile} email={session.email}>
        <RiderRestricted status="Suspended" />
      </RiderShell>
    );
  }

  if (rider.status === "Blocked") {
    return (
      <RiderShell profile={profile} email={session.email}>
        <RiderRestricted status="Blocked" />
      </RiderShell>
    );
  }

  if (rider.status === "PendingVerification") {
    return (
      <RiderShell profile={profile} email={session.email}>
        <RiderPending />
      </RiderShell>
    );
  }

  return (
    <RiderShell profile={profile} email={session.email}>
      <RiderDashboard rider={rider} />
    </RiderShell>
  );
}

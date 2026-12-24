import Container from "@components/container";
import ProfileCard from "@components/app/profile-card";
import RiderCard from "@components/app/rider-card";
import { IconMessage, IconMoney, IconPin } from "@components/icons";
import type { UserProfile } from "@/lib/profile";

const HIGHLIGHTS = [
  {
    icon: IconPin,
    title: "Asignación por cercanía",
    description: "Te conectamos con el rider disponible más cerca de tu punto de recogida.",
  },
  {
    icon: IconMessage,
    title: "Contacto directo",
    description: "Coordina los detalles por WhatsApp con tu rider asignado.",
  },
  {
    icon: IconMoney,
    title: "Pago directo",
    description: "Pagas directo al rider, sin retenciones de la plataforma.",
  },
] as const;

type DashboardProps = {
  profile: UserProfile;
  email: string;
};

export default function Dashboard({ profile, email }: DashboardProps) {
  const firstName = profile.fullName?.trim().split(/\s+/)[0] || null;
  const requiresVerification = profile.status === "PendingVerification";

  return (
    <main>
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 h-[30rem] w-[30rem] rounded-full bg-lime/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-lime/20 blur-3xl"
        />

        <Container className="relative pb-16 pt-10 sm:pt-14 lg:pb-20 lg:pt-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-deep" />
              Tu cuenta Motta
            </p>

            <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl lg:text-6xl">
              {firstName ? (
                <>
                  Hola,{" "}
                  <span className="relative inline-block">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-1 h-3 -rotate-1 rounded-full bg-lime sm:h-4"
                    />
                    <span className="relative">{firstName}</span>
                  </span>
                  .
                </>
              ) : (
                "Hola de nuevo."
              )}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {requiresVerification
                ? "Tu cuenta está pendiente de verificación. Completa la validación de tus datos para poder pedir tu primer rider."
                : "Pide un rider y te conectamos con el motorizado disponible más cercano. Coordinas por WhatsApp y pagas directo."}
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RiderCard requiresVerification={requiresVerification} />
            </div>
            <div className="lg:col-span-5">
              <ProfileCard profile={profile} email={email} />
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {HIGHLIGHTS.map(({ icon: HighlightIcon, title, description }) => (
              <article
                key={title}
                className="rounded-3xl border border-ink/10 bg-cream-soft p-5"
              >
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ink text-lime">
                  <HighlightIcon className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}

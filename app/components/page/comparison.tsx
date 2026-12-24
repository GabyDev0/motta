import Container from "@components/container";
import SectionHeading from "@components/section-heading";

const COMPARISON_ROWS = [
  {
    criterion: "Asignación",
    centralizedApps: "Algoritmo centralizado, con procesos rígidos y tarifas que cambian.",
    whatsappGroups: "Quien responda primero, aunque esté lejos de tu punto de recogida.",
    motta: "El motorizado disponible más cercano a tu ubicación real.",
  },
  {
    criterion: "Tarifa",
    centralizedApps: "Dinámica: sube en horas pico o días de lluvia.",
    whatsappGroups: "Regateo constante y sin precio claro.",
    motta: "Plana y predecible en trayectos cortos.",
  },
  {
    criterion: "Contacto",
    centralizedApps: "Chat interno o llamada enmascarada dentro de la app.",
    whatsappGroups: "Directo, pero sin orden ni respaldo.",
    motta: "Enlace directo a WhatsApp con tu rider asignado.",
  },
  {
    criterion: "Pago",
    centralizedApps: "La plataforma retiene el pago y lo liquida después.",
    whatsappGroups: "Directo, pero sin trazabilidad.",
    motta: "Directo P2P: el dinero va del usuario al motorizado.",
  },
  {
    criterion: "Envíos especiales",
    centralizedApps: "Flujos encajonados para insumos, repuestos o encargos.",
    whatsappGroups: "Flexibles, pero sin control ni mediación.",
    motta: "Flexibles de punta a punta, con registro y mediación.",
  },
];

export default function Comparison() {
  return (
    <section id="comparativa" className="border-y border-ink/10 bg-cream-soft">
      <Container className="py-20 sm:py-24 lg:py-28">
        <SectionHeading
          eyebrow="Comparativa"
          title="Lo mejor de ambos mundos, sin sus problemas."
          description="Motta no intenta replicar una super-app ni una logística corporativa. Toma la inmediatez y flexibilidad del trato directo y le suma asignación automática, precio claro y trazabilidad."
        />

        <div className="mt-12 overflow-hidden rounded-[1.75rem] border border-ink/10 bg-cream">
          <table className="hidden w-full border-collapse text-left md:table">
            <thead>
              <tr className="border-b border-ink/10 bg-cream-soft">
                <th
                  scope="col"
                  className="w-[16%] p-5 text-left text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted"
                >
                  Criterio
                </th>
                <th
                  scope="col"
                  className="p-5 text-left text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted"
                >
                  Apps centralizadas
                </th>
                <th
                  scope="col"
                  className="p-5 text-left text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted"
                >
                  Grupos de WhatsApp
                </th>
                <th
                  scope="col"
                  className="bg-lime p-5 text-left text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                    Motta
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion} className="border-b border-ink/10 last:border-0">
                  <th scope="row" className="p-5 align-top text-sm font-bold text-ink">
                    {row.criterion}
                  </th>
                  <td className="p-5 align-top text-sm leading-relaxed text-muted">
                    {row.centralizedApps}
                  </td>
                  <td className="p-5 align-top text-sm leading-relaxed text-muted">
                    {row.whatsappGroups}
                  </td>
                  <td className="bg-lime/40 p-5 align-top text-sm font-medium leading-relaxed text-ink">
                    {row.motta}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="divide-y divide-ink/10 md:hidden">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.criterion} className="p-5">
                <p className="text-sm font-bold text-ink">{row.criterion}</p>
                <dl className="mt-3 space-y-3">
                  <div>
                    <dt className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                      Apps centralizadas
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted">
                      {row.centralizedApps}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-muted">
                      Grupos de WhatsApp
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted">
                      {row.whatsappGroups}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-lime/50 p-3">
                    <dt className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-ink/70">
                      Motta
                    </dt>
                    <dd className="mt-1 text-sm font-medium leading-relaxed text-ink">
                      {row.motta}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

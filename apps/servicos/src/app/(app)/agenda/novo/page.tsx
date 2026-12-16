import Link from "next/link";
import { requireModule } from "@/lib/auth";
import { clientOptions, listServices } from "@prumo/core/queries";
import { isValidDateStr, partsInTz, todayInTz } from "@prumo/core/format";
import { segmentOf } from "@prumo/core/niches";
import { AppointmentForm } from "@/components/appointment-form";
import { Empty, PageHeader } from "@prumo/ui/page";

export default async function NovoAgendamento({
  searchParams,
}: {
  searchParams: Promise<{ dia?: string; cliente?: string }>;
}) {
  const { tenant } = await requireModule("agenda");
  const sp = await searchParams;
  const [clients, services] = await Promise.all([clientOptions(tenant.id), listServices(tenant.id, true)]);
  const today = todayInTz(tenant.timezone);
  const date = isValidDateStr(sp.dia) ? sp.dia : today;

  // Próxima meia hora cheia, se for hoje; senão 09:00.
  let time = "09:00";
  if (date === today) {
    const [h, m] = partsInTz(new Date(), tenant.timezone).time.split(":").map(Number);
    const next = Math.min(h * 60 + m + 30 - ((m + 30) % 30), 23 * 60 + 30);
    time = `${String(Math.floor(next / 60)).padStart(2, "0")}:${String(next % 60).padStart(2, "0")}`;
  }

  const word = segmentOf(tenant.segment).appointmentWord;

  return (
    <main>
      <PageHeader title={`Marcar ${word.toLowerCase()}`} back={`/agenda?dia=${date}`} />
      <div className="px-4 pt-4">
        {services.length === 0 ? (
          <Empty title="Cadastre um serviço primeiro" text="A agenda precisa saber o que você faz e quanto custa.">
            <Link href="/servicos" className="btn-primary">Cadastrar serviço</Link>
          </Empty>
        ) : (
          <AppointmentForm
            clients={clients}
            services={services}
            initial={{ date, time, clientId: sp.cliente && clients.some((c) => c.id === sp.cliente) ? sp.cliente : undefined }}
          />
        )}
      </div>
    </main>
  );
}

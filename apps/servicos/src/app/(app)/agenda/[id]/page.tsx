import Link from "next/link";
import { notFound } from "next/navigation";
import { requireModule } from "@/lib/auth";
import { clientOptions, getAppointment, listServices } from "@prumo/core/queries";
import { partsInTz } from "@prumo/core/format";
import { AppointmentForm } from "@/components/appointment-form";
import { PageHeader } from "@prumo/ui/page";
import { deleteAppointment, setAppointmentStatus } from "../../actions";

export default async function EditarAgendamento({ params }: { params: Promise<{ id: string }> }) {
  const { tenant } = await requireModule("agenda");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const row = await getAppointment(tenant.id, id);
  if (!row) notFound();
  const { a, client } = row;
  const [clients, services] = await Promise.all([clientOptions(tenant.id), listServices(tenant.id)]);
  const { date, time } = partsInTz(a.startsAt, tenant.timezone);
  // Mantém o serviço atual na lista mesmo se estiver desativado.
  const svcList = services.filter((s) => s.active || s.id === a.serviceId);

  return (
    <main>
      <PageHeader title={client.name} subtitle={`${a.serviceName} · status: ${a.status}`} back={`/agenda?dia=${date}`} />
      <div className="space-y-6 px-4 pt-4">
        <Link href={`/clientes/${client.id}`} className="link text-sm">Ver ficha do cliente</Link>

        <AppointmentForm
          clients={clients}
          services={svcList}
          initial={{
            id: a.id,
            clientId: a.clientId,
            serviceId: a.serviceId ?? undefined,
            date,
            time,
            price: (a.priceCents / 100).toFixed(2).replace(".", ","),
            notes: a.notes ?? "",
          }}
        />

        <div className="space-y-3 border-t border-rule-2 pt-4">
          <h2>Outras ações</h2>
          <div className="flex flex-wrap gap-2">
            {a.status !== "agendado" && (
              <form action={setAppointmentStatus}>
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="status" value="agendado" />
                <button className="btn-secondary">Voltar para marcado</button>
              </form>
            )}
            {a.status !== "cancelado" && (
              <form action={setAppointmentStatus}>
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="status" value="cancelado" />
                <button className="btn-secondary">Cancelar horário</button>
              </form>
            )}
            <form action={deleteAppointment}>
              <input type="hidden" name="id" value={a.id} />
              <input type="hidden" name="date" value={date} />
              <button className="btn-danger">Apagar</button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

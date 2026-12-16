import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getClient } from "@prumo/core/queries";
import { brl, friendlyDay, partsInTz, prettyPhone, shortDate, todayInTz, waLink } from "@prumo/core/format";
import { chargeLink } from "@prumo/core/messages";
import { PageHeader } from "@prumo/ui/page";
import { WhatsIcon } from "@prumo/ui/primitives";
import { markChargePaid } from "../../actions";

const ST: Record<string, string> = { agendado: "Marcado", concluido: "Feito", faltou: "Faltou", cancelado: "Cancelado" };

export default async function ClientePage({ params }: { params: Promise<{ id: string }> }) {
  const { tenant } = await requireAuth();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const data = await getClient(tenant.id, id);
  if (!data) notFound();
  const { client, history, openCharges } = data;
  const today = todayInTz(tenant.timezone);
  const owed = openCharges.reduce((s, c) => s + c.amountCents, 0);
  const chat = waLink(client.phone, `Olá, ${client.name.split(" ")[0]}!`);
  const charge = owed > 0 ? chargeLink(tenant, client, owed) : null;

  return (
    <main>
      <PageHeader
        title={client.name}
        subtitle={prettyPhone(client.phone) || "sem telefone"}
        back="/clientes"
        action={<Link href={`/clientes/${client.id}/editar`} className="link text-sm">Editar</Link>}
      />
      <div className="space-y-8 px-4 pt-4">
        <div className="grid grid-cols-2 gap-2">
          <Link href={`/agenda/novo?cliente=${client.id}`} className="btn-primary">Marcar horário</Link>
          {chat ? (
            <a href={chat} target="_blank" rel="noreferrer" className="btn-secondary"><WhatsIcon /> Conversar</a>
          ) : (
            <Link href={`/clientes/${client.id}/editar`} className="btn-secondary">Pôr telefone</Link>
          )}
        </div>

        {client.notes && (
          <p className="border-l-2 border-rule-2 pl-3 text-ink-2">{client.notes}</p>
        )}

        <section>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2>{owed ? "Em aberto" : "Não deve nada"}</h2>
            <Link href={`/devendo/nova?cliente=${client.id}`} className="link text-sm">Lançar valor</Link>
          </div>
          {openCharges.length > 0 && (
            <>
              <ul className="ruled">
                {openCharges.map((c) => (
                  <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-rule py-2">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{c.description}</span>
                      <span className="text-sm text-muted">desde <span className="num">{shortDate(c.dueDate)}</span></span>
                    </span>
                    <span className="num">{brl(c.amountCents)}</span>
                    <form action={markChargePaid}>
                      <input type="hidden" name="id" value={c.id} />
                      <button type="submit" className="btn-secondary px-3 text-sm">Recebi</button>
                    </form>
                  </li>
                ))}
                <li className="flex items-baseline justify-between border-b border-rule-2 py-2">
                  <span className="font-medium">Total</span>
                  <span className="num text-lg">{brl(owed)}</span>
                </li>
              </ul>
              {charge && (
                <a href={charge} target="_blank" rel="noreferrer" className="btn-secondary mt-4 w-full"><WhatsIcon /> Cobrar no WhatsApp</a>
              )}
            </>
          )}
        </section>

        <section>
          <h2 className="mb-2">Histórico</h2>
          {history.length === 0 ? (
            <p className="text-muted">Ainda não teve atendimentos.</p>
          ) : (
            <ul className="ruled">
              {history.map((a) => {
                const p = partsInTz(a.startsAt, tenant.timezone);
                return (
                  <li key={a.id} className="border-b border-rule">
                    <Link href={`/agenda/${a.id}`} className="row-link grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block font-medium">{a.serviceName}</span>
                        <span className="text-sm text-muted">{friendlyDay(p.date, today)}, <span className="num">{p.time}</span></span>
                      </span>
                      <span className="text-sm text-muted">{ST[a.status]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

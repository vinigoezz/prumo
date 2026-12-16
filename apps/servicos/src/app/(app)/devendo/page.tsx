import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { moneySummary, openCharges, recentPayments } from "@prumo/core/queries";
import { brl, partsInTz, shortDate, todayInTz } from "@prumo/core/format";
import { chargeLink } from "@prumo/core/messages";
import { Empty, PageHeader, PrimaryLink } from "@prumo/ui/page";
import { StatusIcon, WhatsIcon } from "@prumo/ui/primitives";
import { markChargePaid, undoPayment } from "../actions";

export default async function DevendoPage() {
  const { tenant } = await requireAuth();
  const [open, paid, money] = await Promise.all([
    openCharges(tenant.id),
    recentPayments(tenant.id),
    moneySummary(tenant.id, tenant.timezone),
  ]);
  const today = todayInTz(tenant.timezone);

  // Agrupa por cliente: o dono pensa em "quem", não em "qual cobrança".
  const byClient = new Map<string, { name: string; phone: string | null; total: number; oldest: string; items: typeof open }>();
  for (const r of open) {
    const g = byClient.get(r.ch.clientId) ?? { name: r.clientName, phone: r.clientPhone, total: 0, oldest: r.ch.dueDate, items: [] };
    g.total += r.ch.amountCents;
    if (r.ch.dueDate < g.oldest) g.oldest = r.ch.dueDate;
    g.items.push(r);
    byClient.set(r.ch.clientId, g);
  }
  const groups = [...byClient.entries()].sort((a, b) => b[1].total - a[1].total);

  return (
    <main>
      <PageHeader title="Quem está devendo" action={<PrimaryLink href="/devendo/nova" label="Lançar" />} />
      <div className="space-y-8 px-4 pt-5">
        <div className="flex items-end justify-between gap-4 border-b border-rule-2 pb-4">
          <div>
            <p className="label mb-0">Total a receber</p>
            <p className="mt-1 font-display text-3xl font-semibold tracking-[-0.03em]">{brl(money.pending)}</p>
          </div>
          {money.overdue > 0 && (
            <p className="text-right text-sm text-ink-2">
              <span className="num block">{brl(money.overdue)}</span>
              de dias anteriores
            </p>
          )}
        </div>

        {!tenant.pixKey && groups.length > 0 && (
          <p className="text-sm text-ink-2">
            <Link href="/ajustes" className="link">Cadastre sua chave Pix</Link> nos ajustes: ela vai junto na mensagem de cobrança.
          </p>
        )}

        {groups.length === 0 ? (
          <Empty title="Ninguém devendo" text="Quando um atendimento ficar para pagar depois, ele aparece aqui." />
        ) : (
          <ul className="space-y-8">
            {groups.map(([clientId, g]) => {
              const wa = chargeLink(tenant, { name: g.name, phone: g.phone }, g.total);
              const late = g.oldest < today;
              return (
                <li key={clientId}>
                  <div className="flex items-baseline justify-between gap-3 border-b border-rule-2 pb-2">
                    <Link href={`/clientes/${clientId}`} className="min-w-0">
                      <span className="block truncate font-display text-lg font-medium">{g.name}</span>
                      <span className={`tag ${late ? "text-error" : "text-muted"}`}>
                        <StatusIcon kind="clock" />
                        {late
                          ? `em aberto desde ${shortDate(g.oldest)}`
                          : g.oldest === today
                            ? "vence hoje"
                            : `vence ${shortDate(g.oldest)}`}
                      </span>
                    </Link>
                    <span className="num text-lg">{brl(g.total)}</span>
                  </div>
                  <ul>
                    {g.items.map(({ ch }) => (
                      <li key={ch.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-rule py-2">
                        <span className="min-w-0 truncate text-ink-2">{ch.description}</span>
                        <span className="num">{brl(ch.amountCents)}</span>
                        <form action={markChargePaid}>
                          <input type="hidden" name="id" value={ch.id} />
                          <button type="submit" className="btn-secondary px-3 text-sm">Recebi</button>
                        </form>
                      </li>
                    ))}
                  </ul>
                  {wa ? (
                    <a href={wa} target="_blank" rel="noreferrer" className="btn-secondary mt-3 w-full">
                      <WhatsIcon /> Cobrar no WhatsApp
                    </a>
                  ) : (
                    <p className="mt-3 text-sm text-muted">
                      Sem WhatsApp cadastrado. <Link href={`/clientes/${clientId}/editar`} className="link">Adicionar telefone</Link>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {paid.length > 0 && (
          <section>
            <h2 className="mb-2">Recebidos recentemente</h2>
            <ul className="ruled">
              {paid.map(({ ch, clientName }) => (
                <li key={ch.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-rule py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{clientName}</span>
                    <span className="block truncate text-sm text-muted">
                      {ch.description}, <span className="num">{shortDate(partsInTz(ch.paidAt!, tenant.timezone).date)}</span>
                      {ch.paymentMethod ? `, ${ch.paymentMethod.toLowerCase()}` : ""}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="num block">{brl(ch.amountCents)}</span>
                    <form action={undoPayment}>
                      <input type="hidden" name="id" value={ch.id} />
                      <button type="submit" className="link inline-flex min-h-8 items-center text-xs text-muted">desfazer</button>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}

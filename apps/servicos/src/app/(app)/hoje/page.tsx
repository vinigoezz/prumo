import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { appointmentsForDay, moneySummary } from "@prumo/core/queries";
import { brl, todayInTz, addDays, weekdayDate } from "@prumo/core/format";
import { segmentOf } from "@prumo/core/niches";
import { AppointmentCard } from "@/components/appointment-card";
import { Empty } from "@prumo/ui/page";

function greeting(tz: string) {
  const h = Number(new Intl.DateTimeFormat("en", { timeZone: tz, hour: "numeric", hour12: false }).format(new Date()));
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default async function HojePage({ searchParams }: { searchParams: Promise<{ bemvindo?: string }> }) {
  const { user, tenant } = await requireAuth();
  const sp = await searchParams;
  const today = todayInTz(tenant.timezone);
  const [list, tomorrow, money] = await Promise.all([
    appointmentsForDay(tenant.id, tenant.timezone, today),
    appointmentsForDay(tenant.id, tenant.timezone, addDays(today, 1)),
    moneySummary(tenant.id, tenant.timezone),
  ]);
  const seg = segmentOf(tenant.segment);
  const active = list.filter((r) => r.a.status !== "cancelado");
  const pendingTomorrow = tomorrow.filter((r) => r.a.status === "agendado").length;

  return (
    <main className="px-4 pt-6">
      <p className="text-sm text-muted">
        {greeting(tenant.timezone)}, {user.name.split(" ")[0]}. {tenant.name}
      </p>
      <h1 className="mt-1">Hoje</h1>

      {sp.bemvindo && (
        <section className="card mt-5 p-4">
          <h2>Sua conta está pronta</h2>
          <p className="mt-2 text-ink-2">
            Já deixamos alguns serviços cadastrados. Agora traga seus clientes: dá para colar direto da planilha.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/clientes/importar" className="btn-primary">Importar clientes</Link>
            <Link href="/agenda/novo" className="btn-secondary">Marcar {seg.appointmentWord.toLowerCase()}</Link>
          </div>
        </section>
      )}

      <section aria-label="Dinheiro" className="card mt-5 grid grid-cols-2 overflow-hidden">
        <Link href="/devendo" className="row-link p-4">
          <span className="label mb-0">Estão devendo</span>
          <span className="mt-1 block font-display text-2xl font-semibold tracking-[-0.03em]">{brl(money.pending)}</span>
          <span className="mt-1 block text-sm text-muted">
            {money.debtors} {money.debtors === 1 ? "cliente" : "clientes"}
          </span>
        </Link>
        <div className="border-l border-rule-2 p-4">
          <span className="label mb-0">Recebido no mês</span>
          <span className="mt-1 block font-display text-2xl font-semibold tracking-[-0.03em]">{brl(money.receivedMonth)}</span>
          <span className="mt-1 block text-sm text-muted">{active.length} na agenda hoje</span>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2>{weekdayDate(today)}</h2>
          <Link href="/agenda/novo" className="link text-sm">Marcar horário</Link>
        </div>
        {list.length === 0 ? (
          <Empty title="Nada marcado para hoje" text="Quando marcar um horário, ele aparece aqui com o botão de lembrete no WhatsApp.">
            <Link href="/agenda/novo" className="btn-primary">Marcar agora</Link>
          </Empty>
        ) : (
          <ul className="ruled">
            {list.map((r) => (
              <AppointmentCard key={r.a.id} a={r.a} clientName={r.clientName} clientPhone={r.clientPhone} tenant={tenant} />
            ))}
          </ul>
        )}
      </section>

      {pendingTomorrow > 0 && (
        <p className="mt-6 text-sm text-ink-2">
          Amanhã tem {pendingTomorrow} {pendingTomorrow > 1 ? "horários marcados" : "horário marcado"}.{" "}
          <Link href={`/agenda?dia=${addDays(today, 1)}`} className="link">Mande os lembretes hoje</Link> e evite faltas.
        </p>
      )}
    </main>
  );
}

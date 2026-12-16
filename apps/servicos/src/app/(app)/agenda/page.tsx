import Link from "next/link";
import { requireModule } from "@/lib/auth";
import { appointmentsForDay, countByDay } from "@prumo/core/queries";
import { addDays, brl, friendlyDay, isValidDateStr, todayInTz } from "@prumo/core/format";
import { AppointmentCard } from "@/components/appointment-card";
import { Empty, PageHeader, PrimaryLink } from "@prumo/ui/page";
import { segmentOf } from "@prumo/core/niches";

const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d={dir === "left" ? "M15 18 9 12l6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ dia?: string }> }) {
  const { tenant } = await requireModule("agenda");
  const sp = await searchParams;
  const today = todayInTz(tenant.timezone);
  const day = isValidDateStr(sp.dia) ? sp.dia : today;
  const stripStart = addDays(day, -3);
  const strip = Array.from({ length: 7 }, (_, i) => addDays(stripStart, i));

  const [list, counts] = await Promise.all([
    appointmentsForDay(tenant.id, tenant.timezone, day),
    countByDay(tenant.id, tenant.timezone, stripStart, 7),
  ]);
  const expected = list
    .filter((r) => r.a.status === "agendado" || r.a.status === "concluido")
    .reduce((s, r) => s + r.a.priceCents, 0);
  const word = segmentOf(tenant.segment).appointmentWord.toLowerCase();

  return (
    <main>
      <PageHeader title="Agenda" subtitle={friendlyDay(day, today)} action={<PrimaryLink href={`/agenda/novo?dia=${day}`} label="Marcar" />} />

      <div className="px-4 pt-4">
        <div className="flex items-stretch gap-1">
          <Link href={`/agenda?dia=${addDays(day, -7)}`} className="row-link grid w-8 place-items-center text-muted" aria-label="Semana anterior">
            <Chevron dir="left" />
          </Link>
          <ol className="tray grid flex-1 grid-cols-7 gap-1">
            {strip.map((d) => {
              const [y, m, dd] = d.split("-").map(Number);
              const wd = new Date(Date.UTC(y, m - 1, dd)).getUTCDay();
              const sel = d === day;
              const n = counts[d] ?? 0;
              return (
                <li key={d}>
                  <Link
                    href={`/agenda?dia=${d}`}
                    aria-current={sel ? "date" : undefined}
                    aria-label={`${friendlyDay(d, today)}, ${n} ${n === 1 ? word : word + "s"}`}
                    className={`key-option flex flex-col items-center px-0 py-1.5 text-xs ${
                      sel ? "translate-y-[2px] border-accent bg-accent-wash text-accent-deep shadow-[var(--shadow-key-press)]" : ""
                    }`}
                  >
                    <span className={sel ? "" : d === today ? "font-medium text-accent" : "text-muted"}>{WD[wd]}</span>
                    <span className="num text-base">{dd}</span>
                    <span className={`num ${sel ? "" : "text-muted"}`}>{n || "\u00a0"}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link href={`/agenda?dia=${addDays(day, 7)}`} className="row-link grid w-8 place-items-center text-muted" aria-label="Próxima semana">
            <Chevron dir="right" />
          </Link>
        </div>
        {day !== today && (
          <Link href="/agenda" className="link mt-3 inline-block text-sm">Voltar para hoje</Link>
        )}

        <div className="mb-2 mt-8 flex items-baseline justify-between gap-3">
          <h2>
            {list.length} {list.length === 1 ? word : word + "s"}
          </h2>
          {expected > 0 && (
            <p className="text-sm text-muted">
              previsto <span className="num text-ink">{brl(expected)}</span>
            </p>
          )}
        </div>

        {list.length === 0 ? (
          <Empty title="Dia livre" text="Nenhum horário marcado neste dia.">
            <Link href={`/agenda/novo?dia=${day}`} className="btn-primary">Marcar neste dia</Link>
          </Empty>
        ) : (
          <ul className="ruled">
            {list.map((r) => (
              <AppointmentCard key={r.a.id} a={r.a} clientName={r.clientName} clientPhone={r.clientPhone} tenant={tenant} />
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

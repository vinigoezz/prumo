import Link from "next/link";
import type { Appointment, Tenant } from "@prumo/db/schema";
import { setAppointmentStatus } from "@/app/(app)/actions";
import { brl, partsInTz } from "@prumo/core/format";
import { reminderLink } from "@prumo/core/messages";
import { StatusIcon, WhatsIcon } from "@prumo/ui/primitives";

const STATUS = {
  agendado: { label: "Marcado", cls: "text-muted", icon: "circle" },
  concluido: { label: "Feito", cls: "text-success", icon: "check" },
  faltou: { label: "Faltou", cls: "text-error", icon: "x" },
  cancelado: { label: "Cancelado", cls: "text-muted", icon: "slash" },
} as const;

/** Uma linha da página do dia: hora na margem, cliente e serviço, valor na coluna da direita. */
export function AppointmentCard({
  a,
  clientName,
  clientPhone,
  tenant,
}: {
  a: Appointment;
  clientName: string;
  clientPhone: string | null;
  tenant: Tenant;
}) {
  const { time } = partsInTz(a.startsAt, tenant.timezone);
  const st = STATUS[a.status];
  const open = a.status === "agendado";
  const remind = open ? reminderLink(tenant, a, { name: clientName, phone: clientPhone }) : null;

  return (
    <li className="border-b border-rule py-3">
      <div className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-baseline gap-x-3">
        <span className={`num text-lg ${open ? "text-ink" : "text-muted"}`}>{time}</span>
        <Link href={`/agenda/${a.id}`} className="min-w-0">
          <span className={`block truncate font-medium ${a.status === "cancelado" ? "text-muted line-through" : ""}`}>{clientName}</span>
          <span className="block truncate text-sm text-muted">{a.serviceName}</span>
        </Link>
        <span className="text-right">
          {a.priceCents > 0 && <span className="num block">{brl(a.priceCents)}</span>}
          <span className={`tag mt-1 ${st.cls}`}><StatusIcon kind={st.icon} />{st.label}</span>
        </span>
      </div>

      {open && (
        <div className="mt-3 grid grid-cols-3 gap-2 pl-[4.75rem]">
          <details className="relative">
            <summary className="btn-secondary w-full list-none px-2 text-sm">Concluir</summary>
            <div className="card absolute left-0 z-[100] mt-2 w-60 overflow-hidden">
              <p className="border-b border-rule px-3 py-2 text-sm text-muted">Já recebeu?</p>
              {a.priceCents > 0 ? (
                <>
                  {["Pix", "Dinheiro", "Cartão"].map((m) => (
                    <form key={m} action={setAppointmentStatus}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="status" value="concluido" />
                      <input type="hidden" name="payment" value="pago" />
                      <input type="hidden" name="method" value={m} />
                      <button type="submit" className="row-link w-full border-b border-rule px-3 py-3 text-left font-medium">
                        Recebi no {m.toLowerCase()}
                      </button>
                    </form>
                  ))}
                  <form action={setAppointmentStatus}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="status" value="concluido" />
                    <input type="hidden" name="payment" value="devendo" />
                    <button type="submit" className="row-link w-full px-3 py-3 text-left font-medium">
                      Ficou devendo
                    </button>
                  </form>
                </>
              ) : (
                <form action={setAppointmentStatus}>
                  <input type="hidden" name="id" value={a.id} />
                  <input type="hidden" name="status" value="concluido" />
                  <button type="submit" className="row-link w-full px-3 py-3 text-left font-medium">
                    Marcar como feito
                  </button>
                </form>
              )}
            </div>
          </details>
          <form action={setAppointmentStatus}>
            <input type="hidden" name="id" value={a.id} />
            <input type="hidden" name="status" value="faltou" />
            <button type="submit" className="btn-secondary w-full px-2 text-sm">Faltou</button>
          </form>
          {remind ? (
            <a href={remind} target="_blank" rel="noreferrer" className="btn-secondary w-full gap-1.5 px-2 text-sm">
              <WhatsIcon className="h-4 w-4" /> Lembrar
            </a>
          ) : (
            <span />
          )}
        </div>
      )}
    </li>
  );
}

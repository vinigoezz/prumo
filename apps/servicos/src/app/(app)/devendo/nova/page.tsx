import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { clientOptions } from "@prumo/core/queries";
import { todayInTz } from "@prumo/core/format";
import { Empty, PageHeader } from "@prumo/ui/page";
import { SubmitButton } from "@prumo/ui/primitives";
import { createCharge } from "../../actions";

export default async function NovaCobranca({ searchParams }: { searchParams: Promise<{ cliente?: string }> }) {
  const { tenant } = await requireAuth();
  const sp = await searchParams;
  const clients = await clientOptions(tenant.id);
  const pre = clients.find((c) => c.id === sp.cliente);
  const back = pre ? `/clientes/${pre.id}` : "/devendo";

  return (
    <main>
      <PageHeader title="Lançar valor em aberto" subtitle="Fiado, mensalidade, parcela…" back={back} />
      <div className="px-4 pt-4">
        {clients.length === 0 ? (
          <Empty title="Cadastre um cliente primeiro">
            <Link href="/clientes/novo" className="btn-primary">Novo cliente</Link>
          </Empty>
        ) : (
          <form action={createCharge} className="space-y-4">
            <input type="hidden" name="back" value={back} />
            <div>
              <label className="label" htmlFor="clientId">Quem está devendo</label>
              <select id="clientId" name="clientId" className="input" defaultValue={pre?.id ?? ""} required>
                <option value="" disabled>Escolha…</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="amount">Valor (R$)</label>
              <input id="amount" name="amount" className="input num text-xl" inputMode="decimal" placeholder="0,00" required />
            </div>
            <div>
              <label className="label" htmlFor="description">Referente a</label>
              <input id="description" name="description" className="input" placeholder="Ex.: mensalidade de dezembro" />
            </div>
            <div>
              <label className="label" htmlFor="dueDate">Vence em</label>
              <input id="dueDate" name="dueDate" type="date" className="input" defaultValue={todayInTz(tenant.timezone)} />
            </div>
            <SubmitButton>Lançar</SubmitButton>
          </form>
        )}
      </div>
    </main>
  );
}

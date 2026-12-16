import { requireModule } from "@/lib/auth";
import { listServices } from "@prumo/core/queries";
import { brl } from "@prumo/core/format";
import { PageHeader } from "@prumo/ui/page";
import { SubmitButton } from "@prumo/ui/primitives";
import { saveService, toggleService } from "../actions";

const money = (c: number) => (c / 100).toFixed(2).replace(".", ",");

export default async function ServicosPage() {
  const { tenant } = await requireModule("servicos");
  const list = await listServices(tenant.id);

  return (
    <main>
      <PageHeader title="Serviços e preços" back="/mais" />
      <div className="space-y-10 px-4 pt-4">
        <ul className="ruled">
          {list.map((s) => (
            <li key={s.id} className="border-b border-rule">
              <details>
                <summary className="row-link grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-3 py-3">
                  <span className={`min-w-0 truncate font-medium ${s.active ? "" : "text-muted line-through"}`}>{s.name}</span>
                  <span className="num text-sm text-muted">{s.durationMin} min</span>
                  <span className="num w-24 text-right">{brl(s.priceCents)}</span>
                </summary>
                <form action={saveService} className="grid grid-cols-2 gap-3 pb-4">
                  <input type="hidden" name="id" value={s.id} />
                  <div className="col-span-2">
                    <label className="label" htmlFor={`name-${s.id}`}>Nome</label>
                    <input id={`name-${s.id}`} name="name" defaultValue={s.name} className="input" required />
                  </div>
                  <div>
                    <label className="label" htmlFor={`price-${s.id}`}>Preço (R$)</label>
                    <input id={`price-${s.id}`} name="price" defaultValue={money(s.priceCents)} className="input" inputMode="decimal" />
                  </div>
                  <div>
                    <label className="label" htmlFor={`dur-${s.id}`}>Duração (min)</label>
                    <input id={`dur-${s.id}`} name="duration" defaultValue={s.durationMin} className="input" inputMode="numeric" />
                  </div>
                  <SubmitButton className="btn-secondary col-span-2">Salvar</SubmitButton>
                </form>
                <form action={toggleService} className="pb-4">
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="active" value={s.active ? "0" : "1"} />
                  <button type="submit" className="btn-secondary whitespace-nowrap px-3 text-sm">
                    {s.active ? "Desativar" : "Reativar"}
                  </button>
                  {s.active && <p className="mt-2 text-sm text-muted">Some da agenda, o histórico fica.</p>}
                </form>
              </details>
            </li>
          ))}
        </ul>

        <form action={saveService} className="card space-y-3 p-4">
          <h2>Novo serviço</h2>
          <div>
            <label className="label" htmlFor="new-name">Nome</label>
            <input id="new-name" name="name" placeholder="Ex.: Corte infantil" className="input" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="price">Preço (R$)</label>
              <input id="price" name="price" placeholder="0,00" className="input" inputMode="decimal" />
            </div>
            <div>
              <label className="label" htmlFor="duration">Duração (min)</label>
              <input id="duration" name="duration" defaultValue={30} className="input" inputMode="numeric" />
            </div>
          </div>
          <SubmitButton>Adicionar</SubmitButton>
        </form>
      </div>
    </main>
  );
}

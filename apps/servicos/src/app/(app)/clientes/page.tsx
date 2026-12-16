import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { listClients } from "@prumo/core/queries";
import { brl, prettyPhone } from "@prumo/core/format";
import { Empty, Notice, PageHeader, PrimaryLink } from "@prumo/ui/page";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; importados?: string }>;
}) {
  const { tenant } = await requireAuth();
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const list = await listClients(tenant.id, q);

  return (
    <main>
      <PageHeader title="Clientes" subtitle={`${list.length} ${q ? "encontrados" : "cadastrados"}`} action={<PrimaryLink href="/clientes/novo" label="Novo" />} />
      <div className="space-y-4 px-4 pt-4">
        {sp.importados && <Notice>{sp.importados} clientes importados.</Notice>}
        <form role="search" className="flex gap-2">
          <label htmlFor="q" className="visually-hidden">Buscar cliente</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Buscar pelo nome" className="input" />
          <button type="submit" className="btn-secondary">Buscar</button>
        </form>
        <p className="text-sm text-ink-2">
          Tem os clientes numa planilha ou caderno? <Link href="/clientes/importar" className="link">Importar de uma vez</Link>
        </p>

        {list.length === 0 ? (
          <Empty title={q ? "Ninguém com esse nome" : "Nenhum cliente ainda"} text={q ? undefined : "Cadastre um por um ou cole a lista inteira da sua planilha."}>
            {!q && <Link href="/clientes/importar" className="btn-primary">Importar lista</Link>}
          </Empty>
        ) : (
          <ul className="ruled">
            {list.map(({ c, pending }) => (
              <li key={c.id} className="border-b border-rule">
                <Link href={`/clientes/${c.id}`} className="row-link grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className={`block truncate text-sm ${c.phone ? "num text-muted" : "text-muted"}`}>{prettyPhone(c.phone) || "sem telefone"}</span>
                  </span>
                  {pending > 0 && (
                    <span className="text-right">
                      <span className="num block">{brl(pending)}</span>
                      <span className="text-xs text-muted">em aberto</span>
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}

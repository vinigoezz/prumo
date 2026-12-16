import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { hasModule } from "@prumo/core/niches";
import { PageHeader } from "@prumo/ui/page";

export default async function MaisPage() {
  const { user, tenant } = await requireAuth();
  const items = [
    hasModule(tenant, "servicos") && { href: "/servicos", t: "Serviços e preços", d: "O que você faz, quanto custa e quanto tempo leva" },
    { href: "/ajustes", t: "Ajustes do negócio", d: "Nome, chave Pix e mensagens do WhatsApp" },
    { href: "/exportar", t: "Baixar meus dados", d: "Planilha com clientes, agenda e cobranças", download: true },
  ].filter(Boolean) as { href: string; t: string; d: string; download?: boolean }[];

  return (
    <main>
      <PageHeader title="Mais" subtitle={tenant.name} />
      <div className="space-y-8 px-4 pt-4">
        <ul className="ruled">
          {items.map((i) => {
            const body = (
              <>
                <span className="block font-medium">{i.t}</span>
                <span className="block text-sm text-muted">{i.d}</span>
              </>
            );
            return (
              <li key={i.href} className="border-b border-rule">
                {i.download ? (
                  <a href={i.href} download className="row-link block py-4">{body}</a>
                ) : (
                  <Link href={i.href} className="row-link block py-4">{body}</Link>
                )}
              </li>
            );
          })}
        </ul>
        <div>
          <p className="text-sm text-muted">Você entrou como {user.name}, {user.email}</p>
          <a href="/sair" className="btn-secondary mt-3 w-full">Sair</a>
        </div>
      </div>
    </main>
  );
}

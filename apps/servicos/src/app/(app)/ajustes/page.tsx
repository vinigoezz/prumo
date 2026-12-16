import { requireAuth } from "@/lib/auth";
import { DEFAULT_CHARGE, DEFAULT_REMINDER } from "@prumo/core/niches";
import { Notice, PageHeader } from "@prumo/ui/page";
import { SubmitButton } from "@prumo/ui/primitives";
import { saveSettings } from "../actions";

export default async function AjustesPage({ searchParams }: { searchParams: Promise<{ salvo?: string }> }) {
  const { tenant } = await requireAuth();
  const sp = await searchParams;
  return (
    <main>
      <PageHeader title="Ajustes do negócio" back="/mais" />
      <form action={saveSettings} className="space-y-4 px-4 pt-4">
        {sp.salvo && <Notice>Salvo.</Notice>}
        <div>
          <label className="label" htmlFor="name">Nome do negócio</label>
          <input id="name" name="name" className="input" defaultValue={tenant.name} required />
        </div>
        <div>
          <label className="label" htmlFor="pixKey">Chave Pix</label>
          <input id="pixKey" name="pixKey" className="input" defaultValue={tenant.pixKey ?? ""} placeholder="CPF, CNPJ, celular, e-mail ou aleatória" />
          <p className="mt-1 text-xs text-muted">Vai junto na mensagem de cobrança, para o cliente pagar na hora.</p>
        </div>
        <div>
          <label className="label" htmlFor="reminderTemplate">Mensagem de lembrete</label>
          <textarea id="reminderTemplate" name="reminderTemplate" rows={4} className="input text-sm" defaultValue={tenant.reminderTemplate ?? DEFAULT_REMINDER} />
          <p className="mt-1 text-xs text-muted">Use {"{cliente}"}, {"{servico}"}, {"{quando}"}, {"{hora}"} e {"{empresa}"}.</p>
        </div>
        <div>
          <label className="label" htmlFor="chargeTemplate">Mensagem de cobrança</label>
          <textarea id="chargeTemplate" name="chargeTemplate" rows={4} className="input text-sm" defaultValue={tenant.chargeTemplate ?? DEFAULT_CHARGE} />
          <p className="mt-1 text-xs text-muted">Use {"{cliente}"}, {"{valor}"}, {"{empresa}"} e {"{pix}"}.</p>
        </div>
        <SubmitButton>Salvar ajustes</SubmitButton>
      </form>
    </main>
  );
}

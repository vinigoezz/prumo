import { saveClient } from "@/app/(app)/actions";
import { SubmitButton } from "@prumo/ui/primitives";

export function ClientForm({
  client,
}: {
  client?: { id: string; name: string; phone: string | null; notes: string | null };
}) {
  return (
    <form action={saveClient} className="space-y-4">
      {client && <input type="hidden" name="id" value={client.id} />}
      <div>
        <label className="label" htmlFor="name">Nome</label>
        <input id="name" name="name" className="input" defaultValue={client?.name} required autoFocus={!client} />
      </div>
      <div>
        <label className="label" htmlFor="phone">WhatsApp</label>
        <input id="phone" name="phone" className="input" inputMode="tel" placeholder="(11) 98765-4321" defaultValue={client?.phone ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor="notes">Anotações</label>
        <textarea id="notes" name="notes" rows={3} className="input" placeholder="Ex.: prefere de manhã, alergia a…" defaultValue={client?.notes ?? ""} />
      </div>
      {client ? (
        <SubmitButton>Salvar</SubmitButton>
      ) : (
        <div className="grid gap-2">
          <SubmitButton name="next" value="agendar">Salvar e marcar horário</SubmitButton>
          <SubmitButton className="btn-secondary w-full">Só salvar</SubmitButton>
        </div>
      )}
    </form>
  );
}

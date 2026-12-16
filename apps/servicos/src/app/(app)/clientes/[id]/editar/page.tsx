import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { getClient } from "@prumo/core/queries";
import { ClientForm } from "@/components/client-form";
import { PageHeader } from "@prumo/ui/page";
import { deleteClient } from "../../../actions";

export default async function EditarCliente({ params }: { params: Promise<{ id: string }> }) {
  const { tenant } = await requireAuth();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const data = await getClient(tenant.id, id);
  if (!data) notFound();
  return (
    <main>
      <PageHeader title="Editar cliente" back={`/clientes/${id}`} />
      <div className="space-y-6 px-4 pt-4">
        <ClientForm client={data.client} />
        <form action={deleteClient} className="border-t border-rule-2 pt-4">
          <input type="hidden" name="id" value={id} />
          <button className="btn-danger w-full">Apagar cliente e todo o histórico</button>
        </form>
      </div>
    </main>
  );
}

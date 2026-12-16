import { ClientForm } from "@/components/client-form";
import { PageHeader } from "@prumo/ui/page";

export default function NovoCliente() {
  return (
    <main>
      <PageHeader title="Novo cliente" back="/clientes" />
      <div className="px-4 pt-4">
        <ClientForm />
      </div>
    </main>
  );
}

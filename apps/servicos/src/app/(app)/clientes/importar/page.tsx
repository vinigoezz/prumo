import { PageHeader } from "@prumo/ui/page";
import { SubmitButton } from "@prumo/ui/primitives";
import { importClients } from "../../actions";

export default function ImportarClientes() {
  return (
    <main>
      <PageHeader title="Importar clientes" back="/clientes" />
      <form action={importClients} className="space-y-6 px-4 pt-4">
        <section>
          <h2>Como funciona</h2>
          <p className="mt-2 text-ink-2">
            Um cliente por linha: nome e telefone. Pode copiar as duas colunas do Excel ou do Google Planilhas e colar
            aqui, ou separar com ponto e vírgula.
          </p>
          <pre className="num mt-3 border-l-2 border-rule-2 bg-key-face px-3 py-2 text-sm">Maria Souza; (11) 98765-4321{"\n"}João Lima; 11 91234-5678{"\n"}Ana Paula</pre>
        </section>
        <div>
          <label className="label" htmlFor="text">Cole a lista aqui</label>
          <textarea id="text" name="text" rows={8} className="input num text-sm" />
        </div>
        <div>
          <label className="label" htmlFor="file">Ou envie um arquivo .csv</label>
          <input id="file" name="file" type="file" accept=".csv,.txt,text/csv" className="block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-[var(--radius-input)] file:border file:border-rule-2 file:bg-key-face file:px-3 file:py-2 file:font-medium file:text-ink file:shadow-[var(--shadow-key)]" />
        </div>
        <SubmitButton pendingText="Importando…">Importar</SubmitButton>
        <p className="text-sm text-muted">
          Tem só no caderno? Tire uma foto e mande para nós que a gente cadastra para você.
        </p>
      </form>
    </main>
  );
}

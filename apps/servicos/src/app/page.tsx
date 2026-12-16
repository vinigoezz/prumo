import Link from "next/link";
import { Logo } from "@prumo/ui/logo";
import { AsciiField } from "@prumo/ui/ascii-field";
import { StatusIcon, WhatsIcon } from "@prumo/ui/primitives";
import { DEFAULT_CHARGE, DEFAULT_REMINDER, SEGMENTS } from "@prumo/core/niches";
import { brl, fillTemplate } from "@prumo/core/format";

/* Todo exemplo desta página é montado com os mesmos modelos e presets que o app usa (src/lib/niches.ts). */

const SAMPLE = {
  name: "Rafael Souza",
  items: [["Corte", "40,00"], ["Pomada modeladora", "35,00"], ["Corte", "40,00"]] as const,
  total: "R$ 115,00",
};
const VARS = { cliente: "Rafael", valor: SAMPLE.total, empresa: "Barbearia do Zé", pix: " Pode pagar pelo Pix: pix@example.com." };
const MESSAGE = fillTemplate(DEFAULT_CHARGE, VARS);
const HIGHLIGHT = [VARS.cliente, VARS.valor, VARS.empresa, "pix@example.com"];

const REMINDER = fillTemplate(DEFAULT_REMINDER, {
  cliente: "Pedro",
  servico: "escova",
  quando: "amanhã",
  hora: "15:30",
  empresa: "Barbearia do Zé",
});

const STEPS = [
  { n: "01", t: "Crie a conta e escolha o ramo", d: "Os serviços do seu ramo já vêm cadastrados." },
  { n: "02", t: "Traga seus clientes", d: "Cole nome e telefone direto da planilha." },
  { n: "03", t: "Marque, conclua e cobre", d: "Lembrete e cobrança saem pelo WhatsApp." },
];

const DAY = [
  { time: "09:00", name: "Carlos Henrique", svc: "Corte", price: 4000, status: "done" as const },
  { time: "10:30", name: "Marcos Vinícius", svc: "Barba", price: 3000, status: "owes" as const },
  { time: "15:30", name: "Pedro Almeida", svc: "Escova", price: 5000, status: "open" as const },
];

const FAQ = [
  { q: "Como funciona o WhatsApp?", a: "O botão abre a conversa com a mensagem pronta. Você confere e aperta enviar." },
  { q: "Preciso de computador?", a: "Não. Abre no navegador do celular, sem instalar nada." },
  { q: "Meu cliente precisa baixar algo?", a: "Não. A mensagem chega no WhatsApp dele, do seu número." },
  { q: "E se eu quiser parar de usar?", a: "Sem fidelidade. Baixe uma planilha com tudo em “Mais”." },
];

function Highlighted({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return (
    <>
      {text.split(re).map((part, i) => (marks.includes(part) ? <span key={i} className="text-accent-2">{part}</span> : part))}
    </>
  );
}

function SectionHead({ id, title, text }: { id: string; title: string; text?: string }) {
  return (
    <div className="max-w-[40rem]">
      <h2 id={id} className="text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[1.05]">{title}</h2>
      {text && <p className="lead mt-4 text-ink-2">{text}</p>}
    </div>
  );
}

const wrap = "mx-auto max-w-[1200px] px-[var(--gutter)]";

export default function Home() {
  return (
    <>
      <a href="#conteudo" className="sr-only z-[400] bg-paper p-3 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Pular para o conteúdo</a>

      <header className="sticky top-0 z-[300] border-b border-rule bg-paper">
        <div className={`${wrap} flex min-h-16 items-center justify-between gap-6`}>
          <Logo href="/" />
          <nav aria-label="Seções" className="hidden items-center gap-6 font-display text-sm md:flex">
            <a href="#como-funciona" className="link">Como funciona</a>
            <a href="#para-quem" className="link">Para quem é</a>
            <a href="#perguntas" className="link">Perguntas</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/entrar" className="link">Entrar</Link>
            <Link href="/criar-conta" className="btn-secondary hidden min-h-10 px-3 text-sm sm:inline-flex">Criar conta</Link>
          </div>
        </div>
      </header>

      <main id="conteudo">
        {/* Hero: campo ASCII + uma cobrança e a mensagem que ela vira */}
        <section className="field-ground relative isolate overflow-hidden border-b border-rule">
          <AsciiField className="absolute inset-0 -z-10 h-full w-full" />
          <div className={`${wrap} grid gap-10 py-12 md:min-h-[calc(100svh-4rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:items-center md:gap-14 md:py-16`}>
            <div>
              <h1 data-field-clear className="max-w-[12ch] text-[clamp(2.6rem,6vw,5.25rem)] leading-[0.98]">O caderno do seu negócio, no celular.</h1>
              <p data-field-clear className="lead mt-6 max-w-[34ch] text-ink-2">Agenda, clientes e cobrança para quem trabalha com horário marcado.</p>
              <div data-field-clear className="mt-8 flex w-fit flex-wrap gap-3">
                <Link href="/criar-conta" className="btn-primary">Começar grátis</Link>
                <a href="#como-funciona" className="btn-secondary">Ver como funciona</a>
              </div>
            </div>

            <figure data-field-clear className="m-0 space-y-3" aria-label="Exemplo: uma cobrança e a mensagem que ela vira">
              <div className="card overflow-hidden">
                <div className="flex items-baseline justify-between border-b border-rule px-4 py-3">
                  <span className="font-display font-medium">{SAMPLE.name}</span>
                  <span className="num">{SAMPLE.total}</span>
                </div>
                <ul className="px-4">
                  {SAMPLE.items.map(([what, v], i) => (
                    <li key={i} className="flex justify-between border-b border-rule py-2 text-sm text-ink-2 last:border-b-0">
                      <span>{what}</span>
                      <span className="num">{v}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between gap-3 border-t border-rule px-4 py-3">
                  <span className="tag text-error"><StatusIcon kind="clock" />Em aberto desde 04/12</span>
                  <span className="btn-secondary pointer-events-none min-h-9 px-3 text-sm" aria-hidden="true">
                    <WhatsIcon className="h-4 w-4" /> Cobrar
                  </span>
                </div>
              </div>
              <div className="graphite overflow-hidden">
                <div className="border-b border-graphite-2 bg-graphite-2 px-4 py-2 font-display text-sm text-graphite-muted">Mensagem que abre no WhatsApp</div>
                <p className="num px-4 py-3 text-[13px] leading-relaxed font-normal">
                  <Highlighted text={MESSAGE} marks={HIGHLIGHT} />
                </p>
              </div>
              <figcaption className="text-sm text-muted">Exemplo com dados de demonstração.</figcaption>
            </figure>
          </div>
        </section>

        {/* Como funciona */}
        <section aria-labelledby="como-funciona" className={`${wrap} scroll-mt-20 py-16 md:py-24`}>
          <SectionHead id="como-funciona" title="Três passos e o caderno fica para trás" />
          <ol className="mt-10 grid gap-x-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="border-t border-rule-2 py-5">
                <span className="num text-sm text-accent">{s.n}</span>
                <h3 className="mt-3 text-xl">{s.t}</h3>
                <p className="mt-2 text-ink-2">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* O dia no app */}
        <section aria-labelledby="o-dia" className="border-y border-rule bg-paper-2">
          <div className={`${wrap} grid gap-12 py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] md:items-center md:gap-16 md:py-24`}>
            <div>
              <SectionHead id="o-dia" title="O dia inteiro numa tela" text="Quem vem, a que horas e quanto vai entrar. Concluiu? Diga se recebeu." />
            </div>

            <figure className="m-0 space-y-3" aria-label="Exemplo da tela Hoje">
              <div className="card overflow-hidden">
                <div className="grid grid-cols-2 border-b border-rule">
                  <div className="p-4">
                    <span className="label mb-0">Estão devendo</span>
                    <span className="mt-1 block font-display text-xl font-semibold tracking-[-0.02em]">{brl(3000)}</span>
                  </div>
                  <div className="border-l border-rule p-4">
                    <span className="label mb-0">Recebido hoje</span>
                    <span className="mt-1 block font-display text-xl font-semibold tracking-[-0.02em]">{brl(4000)}</span>
                  </div>
                </div>
                <ul className="px-4" aria-hidden="true">
                  {DAY.map((a) => (
                    <li key={a.time} className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-baseline gap-x-3 border-b border-rule py-3 last:border-b-0">
                      <span className={`num ${a.status === "open" ? "text-ink" : "text-muted"}`}>{a.time}</span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{a.name}</span>
                        <span className="block text-sm text-muted">{a.svc}</span>
                      </span>
                      <span className="text-right">
                        <span className="num block text-sm">{brl(a.price)}</span>
                        {a.status === "done" && <span className="tag text-success"><StatusIcon kind="check" />Recebi no pix</span>}
                        {a.status === "owes" && <span className="tag text-error"><StatusIcon kind="clock" />Ficou devendo</span>}
                        {a.status === "open" && <span className="tag text-muted"><StatusIcon kind="circle" />Marcado</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="graphite overflow-hidden">
                <div className="border-b border-graphite-2 bg-graphite-2 px-4 py-2 font-display text-sm text-graphite-muted">Lembrete que abre no WhatsApp</div>
                <p className="num px-4 py-3 text-[13px] leading-relaxed font-normal">
                  <Highlighted text={REMINDER} marks={["Pedro", "escova", "amanhã", "15:30", "Barbearia do Zé"]} />
                </p>
              </div>
              <figcaption className="text-sm text-muted">Exemplo com dados de demonstração.</figcaption>
            </figure>
          </div>
        </section>

        {/* Para quem é: os presets reais de cada ramo */}
        <section aria-labelledby="para-quem" className={`${wrap} scroll-mt-20 py-16 md:py-32`}>
          <SectionHead id="para-quem" title="Para quem trabalha com horário marcado" text="A conta já nasce com os serviços do seu ramo." />
          <ul className="ruled mt-10 grid md:grid-cols-2 md:gap-x-10">
            {Object.entries(SEGMENTS).map(([key, s]) => (
              <li key={key} className="border-b border-rule py-5">
                <span className="block font-display text-lg font-medium">{s.label}</span>
                <span className="mt-1 block text-ink-2">{s.starterServices.map((x) => x.name).join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Perguntas */}
        <section aria-labelledby="perguntas" className="scroll-mt-20 border-t border-rule">
          <div className={`${wrap} grid gap-10 py-16 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-16 md:py-32`}>
            <SectionHead id="perguntas" title="Perguntas" />
            <div className="ruled">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-rule-2">
                  <summary className="row-link flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-display font-medium">
                    {f.q}
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 transition-transform duration-[var(--dur-micro)] group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" focusable="false">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </summary>
                  <p className="max-w-[60ch] pb-5 text-ink-2">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Chamada final */}
        <section aria-labelledby="comecar" className="border-t border-rule bg-paper-2">
          <div className={`${wrap} flex flex-col items-start gap-6 py-16 md:flex-row md:items-center md:justify-between md:py-20`}>
            <div>
              <h2 id="comecar" className="text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[1.05]">Organize a semana que vem ainda hoje.</h2>
              <p className="mt-3 text-ink-2">Criar a conta é grátis e leva um minuto.</p>
            </div>
            <Link href="/criar-conta" className="btn-primary shrink-0">Começar grátis</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className={`${wrap} flex flex-col gap-6 py-8 text-sm text-muted md:flex-row md:items-baseline md:justify-between`}>
          <div className="flex flex-col gap-2">
            <Logo />
            <span>Para salão, barbearia, clínica e oficina.</span>
          </div>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#como-funciona" className="link">Como funciona</a>
            <a href="#perguntas" className="link">Perguntas</a>
            <Link href="/entrar" className="link">Entrar</Link>
            <Link href="/criar-conta" className="link">Criar conta</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}

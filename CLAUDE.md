# Prumo

Plataforma SaaS para pequenos negócios: um núcleo único, multi-tenant, com um site por nicho.
Público: donos de negócio que não gostam de sistema. Linguagem simples, tudo pensado para o celular.

Plano completo (sprints, regras, arquitetura): https://claude.ai/artifact/VGNVtnjuUmndqdkfnJ4Loj

Repositório: https://github.com/vinigoezz/prumo. Ambiente principal: GitHub Codespaces (`.devcontainer/`), com Postgres em localhost:5432.

Idioma: código em inglês (nomes de variáveis, funções, tabelas); textos da interface, comentários e commits em português do Brasil.

## Estrutura

```
apps/servicos      Site do nicho 1 (salão, clínica, oficina). Next.js 15, App Router, Server Actions
apps/academias     Nicho 2 (Sprint 4). Ainda não existe
apps/comercio      Nicho 3 (Sprint 6). Ainda não existe
apps/api           API Hono para o app e webhooks (Sprint 7). Ainda não existe
apps/worker        Tarefas agendadas com pg-boss (Sprint 2). Ainda não existe
apps/mobile        App Expo (Sprint 8). Ainda não existe
packages/core      Regras de negócio, formatação, nichos, mensagens, consultas (queries.ts)
packages/db        Schema Drizzle, cliente do banco, migrations (drizzle/)
packages/ui        Tema Cobalt (Hallmark): tokens.css, base.css, styles.css e componentes React
```

Os pacotes são TypeScript puro, sem build: os sites compilam junto (`transpilePackages`).

## Comandos

```
pnpm install
pnpm db:up          # Postgres local no Docker
pnpm db:migrate     # aplica as migrations
pnpm db:seed        # empresa demo: demo@prumo.app / demo123
pnpm dev            # sites em modo dev (servicos em http://localhost:3000)
pnpm typecheck      # tipos de todos os pacotes
pnpm test           # testes de regra (Vitest)
pnpm build
pnpm --filter @prumo/servicos test:e2e   # Playwright (precisa de build + seed antes)
pnpm db:generate    # nova migration depois de mudar packages/db/src/schema.ts
```

Um `.env` só, na raiz (copie `.env.example`). Antes de dizer que terminou: `pnpm typecheck && pnpm test && pnpm build`.

## Regras que nunca quebram

- **Multi-tenant (RN-01):** toda tabela de negócio tem `tenant_id`. O tenant vem SEMPRE da sessão (`requireAuth()` / `requireModule()`), nunca de URL, formulário ou corpo de requisição. Toda consulta filtra por ele. Ao receber um id de outro registro (cliente, serviço…), confira que ele é da mesma empresa antes de usar.
- **Dinheiro (RN-07):** sempre em centavos, `integer`. Nunca `float`. Formate com `brl()` de `@prumo/core/format`.
- **Datas (RN-07):** gravadas em UTC (`timestamptz`), mostradas no fuso da empresa (`tenant.timezone`) com `partsInTz`, `zonedToUtc`, `dayRange`.
- **Módulos por nicho:** o que aparece para cada empresa vem de `tenant.modules` (`packages/core/src/niches.ts`). Nada de `if (nicho === "x")` espalhado; páginas de nicho usam `requireModule("...")`.
- **WhatsApp (RN-14):** na v1 só links `wa.me` com mensagem pronta (`@prumo/core/messages`). Nada de envio automático.
- Toda regra de negócio nova ganha um código `RN-…` no plano e um teste que cita esse código no nome.

## Visual (Hallmark, tema Cobalt)

Classes prontas em `packages/ui/src/styles.css`: `btn-primary`, `btn-secondary`, `btn-danger`, `card`, `graphite`, `tray`, `key-option`, `input`, `label`, `tag`, `num`, `link`, `row-link`.

- Uma só `btn-primary` (tecla azul) por tela; o resto é `btn-secondary`.
- Cores só pelos tokens (`text-ink`, `text-muted`, `bg-paper`, `text-accent`, `text-error`…). Nenhum hex solto.
- Status é texto com ícone (`StatusIcon` + `tag`), nunca um chip colorido.
- Horas e valores em `num` (JetBrains Mono).
- Proibido: emoji como ícone, rótulo em CAIXA ALTA espaçada, travessão (—) nos textos da interface, texto inventado (números, depoimentos).
- Todo controle precisa de foco visível; botões e links com área de toque de 44 px.

## Testes

- Regras puras: Vitest, ao lado do arquivo (`format.test.ts`).
- Fluxos: Playwright em `apps/servicos/e2e/`. O teste "uma empresa não enxerga dados de outra (RN-01)" nunca pode ser removido ou enfraquecido.

## Sprint atual

Sprint 0 concluído: monorepo, pacotes, CI e testes. Próximo: **Sprint 1, Acesso**
- Trocar a sessão caseira (`apps/servicos/src/lib/session.ts` e `auth.ts`) pelo Better Auth em `packages/auth` (e-mail + senha, Google, recuperar senha)
- Papéis Dono, Gerente e Funcionário e convites por e-mail (RN-02, RN-03)
- Row Level Security no Postgres (RN-01)
- Tabela de auditoria para toda ação com dinheiro (RN-04)
- Pronto quando: o teste de isolamento roda no CI e um funcionário convidado só vê o que pode

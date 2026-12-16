# Prumo

Agenda, clientes e cobrança para pequenos negócios: um núcleo único e um site por nicho.

- Plano do produto (sprints, regras RN-…, arquitetura): https://claude.ai/artifact/VGNVtnjuUmndqdkfnJ4Loj
- Contexto para o Claude Code: [CLAUDE.md](./CLAUDE.md)

## Abrir no GitHub Codespaces (recomendado)

[![Abrir no GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/vinigoezz/prumo)

O codespace já sobe com Node, pnpm, Postgres, a extensão do Claude Code e o banco com a empresa demo. Quando terminar de criar:

```bash
pnpm dev        # abra a porta 3000 na aba "Ports" (demo@prumo.app / demo123)
```

Para economizar a cota gratuita, pare o codespace quando terminar (github.com/codespaces → Stop).

## Primeira vez no Windows (jeito rápido)

No terminal do VS Code, dentro da pasta do projeto:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

O script coloca o CI e as configurações do VS Code no lugar, instala as dependências, cria o `.env` e prepara o banco.

## Primeira vez (Windows, Mac ou Linux), passo a passo

Precisa de: Node.js 22 ou mais novo, Git e Docker Desktop.

```bash
corepack enable            # liga o pnpm que vem com o Node
pnpm install
cp .env.example .env       # no PowerShell: Copy-Item .env.example .env
pnpm db:up                 # sobe o Postgres no Docker
pnpm db:migrate
pnpm db:seed               # login demo: demo@prumo.app / demo123
pnpm dev                   # http://localhost:3000
```

Sem Docker? Crie um banco grátis no Neon e cole a connection string em `DATABASE_URL` no `.env`.

## Comandos do dia a dia

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Sobe os sites em modo desenvolvimento |
| `pnpm typecheck` | Confere os tipos de todos os pacotes |
| `pnpm test` | Testes de regra (Vitest) |
| `pnpm build` | Build de produção |
| `pnpm --filter @prumo/servicos test:e2e` | Testes de ponta a ponta (Playwright; rode build e seed antes) |
| `pnpm db:generate` | Gera migration depois de mudar `packages/db/src/schema.ts` |

Na primeira vez dos testes de ponta a ponta: `pnpm --filter @prumo/servicos exec playwright install chromium`.

## Subir para o GitHub

```bash
git init
git add .
git commit -m "Sprint 0: monorepo do Prumo"
gh repo create prumo --private --source . --push
```

O CI (`.github/workflows/ci.yml`) roda tipos, testes de regra, build e os testes de ponta a ponta a cada push.

## Estrutura

```
apps/servicos     site do nicho Serviços (Next.js)
packages/core     regras de negócio e utilitários
packages/db       schema, migrations e cliente do banco (Drizzle)
packages/ui       tema Cobalt e componentes
```

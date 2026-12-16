#!/usr/bin/env bash
# Roda uma vez, quando o codespace é criado.
set -euo pipefail

echo "==> pnpm e dependências"
sudo corepack enable
corepack install
pnpm install

echo "==> Claude Code (linha de comando, para o Remote Control)"
npm install -g @anthropic-ai/claude-code || echo "(não consegui instalar o Claude Code CLI; a extensão do VS Code continua funcionando)"

echo "==> .env"
if [ ! -f .env ]; then
  cp .env.example .env
  sed -i "s|^AUTH_SECRET=.*|AUTH_SECRET=$(openssl rand -base64 32)|" .env
fi

echo "==> Banco (espera o Postgres subir)"
for i in $(seq 1 30); do
  if pnpm --silent db:migrate; then break; fi
  echo "   Postgres ainda subindo... ($i)"; sleep 2
done
pnpm db:seed

echo
echo "Pronto. Rode 'pnpm dev' e abra a porta 3000 (demo@prumo.app / demo123)."

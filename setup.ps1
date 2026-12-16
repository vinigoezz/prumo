# Prumo: preparação no Windows (rode uma vez, no terminal do VS Code, na pasta do projeto)
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1
$ErrorActionPreference = "Stop"

# 1. Arquivos de configuração do CI e do VS Code (só quando vieram na pasta setup\)
if (Test-Path "setup") {
  New-Item -ItemType Directory -Force -Path ".github\workflows", ".vscode" | Out-Null
  Copy-Item "setup\ci.yml" ".github\workflows\ci.yml" -Force
  Copy-Item "setup\vscode-extensions.json" ".vscode\extensions.json" -Force
  Copy-Item "setup\vscode-settings.json" ".vscode\settings.json" -Force
  Write-Host "Configuração do CI e do VS Code no lugar." -ForegroundColor Green
}

# 2. Ferramentas
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js não encontrado. Instale a versão LTS em https://nodejs.org e rode este script de novo." -ForegroundColor Yellow
  exit 1
}
corepack enable
pnpm install

# 3. Variáveis de ambiente
if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  $bytes = New-Object byte[] 32
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $secret = [Convert]::ToBase64String($bytes)
  (Get-Content ".env") -replace "^AUTH_SECRET=.*", "AUTH_SECRET=$secret" | Set-Content ".env"
  Write-Host ".env criado com um AUTH_SECRET novo." -ForegroundColor Green
}

# 4. Banco
if (Get-Command docker -ErrorAction SilentlyContinue) {
  docker compose up -d db
  Start-Sleep -Seconds 5
  pnpm db:migrate
  pnpm db:seed
  Write-Host "Pronto. Rode 'pnpm dev' e abra http://localhost:3000 (demo@prumo.app / demo123)." -ForegroundColor Green
} else {
  Write-Host "Docker não encontrado. Instale o Docker Desktop, ou cole a URL de um banco do Neon em DATABASE_URL no .env," -ForegroundColor Yellow
  Write-Host "e depois rode: pnpm db:migrate; pnpm db:seed; pnpm dev" -ForegroundColor Yellow
}

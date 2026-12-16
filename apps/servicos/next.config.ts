import path from "node:path";
import type { NextConfig } from "next";

// Um .env só, na raiz do monorepo, para todos os sites e pacotes.
// (Variáveis já definidas no ambiente, como na Vercel, têm prioridade.)
try {
  process.loadEnvFile(path.resolve(__dirname, "../../.env"));
} catch {}

const nextConfig: NextConfig = {
  // Os pacotes internos são TypeScript puro; o Next compila junto com o site.
  transpilePackages: ["@prumo/core", "@prumo/db", "@prumo/ui"],
  experimental: {
    serverActions: {
      // No Codespaces o site abre por um endereço *.app.github.dev;
      // sem isso o Next recusa os formulários (Server Actions) vindos dele.
      allowedOrigins: ["localhost:3000", "*.app.github.dev"],
    },
  },
};

export default nextConfig;

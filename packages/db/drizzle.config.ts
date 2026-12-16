import path from "node:path";
import { defineConfig } from "drizzle-kit";

// O .env fica na raiz do monorepo.
try {
  process.loadEnvFile(path.resolve(__dirname, "../../.env"));
} catch {}

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
});

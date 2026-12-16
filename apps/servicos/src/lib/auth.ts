import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { hasModule, type ModuleKey } from "@prumo/core/niches";
import { cache } from "react";
import { eq, and } from "drizzle-orm";
import { db, schema } from "@prumo/db";
import { SESSION_COOKIE, verifySession } from "./session";

/**
 * Retorna usuário + empresa logados, ou manda para /entrar.
 * O tenantId vem SEMPRE daqui (da sessão assinada) — nunca de formulário ou URL.
 */
export const requireAuth = cache(async () => {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);
  if (!session) redirect("/entrar");

  const rows = await db
    .select({ user: schema.users, tenant: schema.tenants })
    .from(schema.users)
    .innerJoin(schema.tenants, eq(schema.tenants.id, schema.users.tenantId))
    .where(and(eq(schema.users.id, session.uid), eq(schema.users.tenantId, session.tid)))
    .limit(1);

  if (!rows[0]) redirect("/sair");
  return rows[0];
});

export async function currentSession() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

/** Bloqueia a página se o módulo não estiver ligado para esta empresa. */
export async function requireModule(mod: ModuleKey) {
  const ctx = await requireAuth();
  if (!hasModule(ctx.tenant, mod)) notFound();
  return ctx;
}

"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@prumo/db";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/session";
import { NICHES, SEGMENTS, DEFAULT_CHARGE, DEFAULT_REMINDER } from "@prumo/core/niches";

export type FormState = { error?: string; values?: Record<string, string> } | undefined;

/** Devolve o que foi digitado (menos a senha) para o formulário não “limpar” após um erro. */
const keep = (form: FormData) => {
  const v = Object.fromEntries([...form.entries()].filter(([k, x]) => typeof x === "string" && !k.startsWith("$") && k !== "password")) as Record<string, string>;
  return v;
};

const signupSchema = z.object({
  business: z.string().trim().min(2, "Coloque o nome do seu negócio."),
  segment: z.enum(Object.keys(SEGMENTS) as [string, ...string[]]),
  name: z.string().trim().min(2, "Coloque seu nome."),
  email: z.email("E-mail inválido.").transform((e) => e.toLowerCase().trim()),
  password: z.string().min(6, "A senha precisa ter pelo menos 6 caracteres."),
});

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message, values: keep(form) };
  const { business, segment, name, email, password } = parsed.data;

  const exists = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
  if (exists) return { error: "Já existe uma conta com esse e-mail. Tente entrar.", values: keep(form) };

  const passwordHash = await bcrypt.hash(password, 10);
  const preset = SEGMENTS[segment];

  const { userId, tenantId } = await db.transaction(async (tx) => {
    const [tenant] = await tx
      .insert(schema.tenants)
      .values({
        name: business,
        niche: "servicos",
        segment,
        modules: [...NICHES.servicos.modules],
        reminderTemplate: DEFAULT_REMINDER,
        chargeTemplate: DEFAULT_CHARGE,
      })
      .returning();
    const [user] = await tx
      .insert(schema.users)
      .values({ tenantId: tenant.id, name, email, passwordHash, role: "dono" })
      .returning();
    // Já começa com serviços de exemplo do ramo — menos trabalho para o dono.
    await tx
      .insert(schema.services)
      .values(preset.starterServices.map((s) => ({ ...s, tenantId: tenant.id })));
    return { userId: user.id, tenantId: tenant.id };
  });

  await startSession(userId, tenantId);
  redirect("/hoje?bemvindo=1");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").toLowerCase().trim();
  const password = String(form.get("password") ?? "");
  const user = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!user || !ok) return { error: "E-mail ou senha incorretos.", values: keep(form) };

  await startSession(user.id, user.tenantId);
  redirect("/hoje");
}

async function startSession(uid: string, tid: string) {
  const token = await signSession({ uid, tid });
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@prumo/db";
import { requireAuth } from "@/lib/auth";
import { isValidDateStr, parseMoney, todayInTz, zonedToUtc } from "@prumo/core/format";

/**
 * Todas as ações começam com requireAuth(): o tenantId vem da sessão.
 * Ao referenciar outro registro (cliente, serviço…), conferimos que ele é da mesma empresa.
 */

const { clients, services, appointments, charges, tenants } = schema;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const uuid = z.uuid();

async function ownedClient(tenantId: string, id: string) {
  if (!uuid.safeParse(id).success) return null;
  return db.query.clients.findFirst({ where: and(eq(clients.tenantId, tenantId), eq(clients.id, id)) });
}

// ───────────── Clientes ─────────────

export async function saveClient(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!name) return;
  const values = { name, phone: str(form, "phone") || null, notes: str(form, "notes") || null };

  if (id) {
    await db.update(clients).set(values).where(and(eq(clients.tenantId, tenant.id), eq(clients.id, id)));
    revalidatePath("/clientes");
    redirect(`/clientes/${id}`);
  }
  const [c] = await db.insert(clients).values({ ...values, tenantId: tenant.id }).returning();
  revalidatePath("/clientes");
  redirect(str(form, "next") === "agendar" ? `/agenda/novo?cliente=${c.id}` : `/clientes/${c.id}`);
}

export async function deleteClient(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  await db.delete(clients).where(and(eq(clients.tenantId, tenant.id), eq(clients.id, id)));
  revalidatePath("/clientes");
  redirect("/clientes");
}

/** Importa "nome; telefone" por linha — aceita colado do Excel (tab), vírgula ou ponto e vírgula. */
export async function importClients(form: FormData) {
  const { tenant } = await requireAuth();
  let text = str(form, "text");
  const file = form.get("file");
  if (file instanceof File && file.size > 0) text += "\n" + (await file.text());

  const rows = text
    .split(/\r?\n/)
    .map((line) => line.split(/\t|;|,(?=\s*[\d(+])/).map((p) => p.trim().replace(/^"|"$/g, "")))
    .filter((p) => p[0] && !/^nome$/i.test(p[0]))
    .slice(0, 2000)
    .map(([name, phone]) => ({ tenantId: tenant.id, name, phone: phone || null }));

  if (rows.length) await db.insert(clients).values(rows);
  revalidatePath("/clientes");
  redirect(`/clientes?importados=${rows.length}`);
}

// ───────────── Serviços ─────────────

export async function saveService(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!name) return;
  const values = {
    name,
    priceCents: parseMoney(str(form, "price")),
    durationMin: Math.max(5, Math.min(600, Number(str(form, "duration")) || 30)),
  };
  if (id) {
    await db.update(services).set(values).where(and(eq(services.tenantId, tenant.id), eq(services.id, id)));
  } else {
    await db.insert(services).values({ ...values, tenantId: tenant.id });
  }
  revalidatePath("/servicos");
}

export async function toggleService(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  const active = str(form, "active") === "1";
  await db.update(services).set({ active }).where(and(eq(services.tenantId, tenant.id), eq(services.id, id)));
  revalidatePath("/servicos");
}

// ───────────── Agenda ─────────────

export type ApptState = { error?: string; values?: Record<string, string> } | undefined;

export async function saveAppointment(_: ApptState, form: FormData): Promise<ApptState> {
  const r = await saveAppointmentInner(form);
  if (r?.error) {
    const values = Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$"))) as Record<string, string>;
    return { ...r, values };
  }
  return r;
}

async function saveAppointmentInner(form: FormData): Promise<ApptState> {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  const date = str(form, "date");
  const time = str(form, "time");
  if (!isValidDateStr(date) || !/^\d{2}:\d{2}$/.test(time)) return { error: "Escolha o dia e a hora." };

  // Cliente: existente ou novo (cadastrado na hora, sem sair da tela).
  let clientId = str(form, "clientId");
  if (clientId === "novo" || !clientId) {
    const name = str(form, "newClientName");
    if (!name) return { error: "Escolha o cliente ou digite o nome de um cliente novo." };
    const [c] = await db
      .insert(clients)
      .values({ tenantId: tenant.id, name, phone: str(form, "newClientPhone") || null })
      .returning();
    clientId = c.id;
  } else if (!(await ownedClient(tenant.id, clientId))) {
    return { error: "Cliente não encontrado." };
  }

  const serviceId = str(form, "serviceId");
  const service = uuid.safeParse(serviceId).success
    ? await db.query.services.findFirst({
        where: and(eq(services.tenantId, tenant.id), eq(services.id, serviceId)),
      })
    : null;
  if (!service) return { error: "Escolha o serviço." };

  const priceInput = str(form, "price");
  const values = {
    clientId,
    serviceId: service.id,
    serviceName: service.name,
    priceCents: priceInput ? parseMoney(priceInput) : service.priceCents,
    durationMin: service.durationMin,
    startsAt: zonedToUtc(date, time, tenant.timezone),
    notes: str(form, "notes") || null,
  };

  if (id) {
    await db
      .update(appointments)
      .set(values)
      .where(and(eq(appointments.tenantId, tenant.id), eq(appointments.id, id)));
  } else {
    await db.insert(appointments).values({ ...values, tenantId: tenant.id });
  }
  revalidatePath("/agenda");
  revalidatePath("/hoje");
  redirect(`/agenda?dia=${date}`);
}

/**
 * Muda o status. Ao concluir, já lança a cobrança:
 *  - "pago"    → cobrança criada como paga (entra no caixa do mês)
 *  - "devendo" → cobrança em aberto (aparece em "Quem está devendo")
 */
export async function setAppointmentStatus(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  const status = str(form, "status") as schema.AppointmentStatus;
  const payment = str(form, "payment"); // "pago" | "devendo" | ""
  const method = str(form, "method") || null;
  if (!["agendado", "concluido", "faltou", "cancelado"].includes(status)) return;

  const appt = await db.query.appointments.findFirst({
    where: and(eq(appointments.tenantId, tenant.id), eq(appointments.id, id)),
  });
  if (!appt) return;

  await db.transaction(async (tx) => {
    await tx.update(appointments).set({ status }).where(eq(appointments.id, appt.id));
    if (status === "concluido" && appt.priceCents > 0 && (payment === "pago" || payment === "devendo")) {
      const existing = await tx.query.charges.findFirst({
        where: and(eq(charges.tenantId, tenant.id), eq(charges.appointmentId, appt.id)),
      });
      if (!existing) {
        await tx.insert(charges).values({
          tenantId: tenant.id,
          clientId: appt.clientId,
          appointmentId: appt.id,
          description: appt.serviceName,
          amountCents: appt.priceCents,
          dueDate: todayInTz(tenant.timezone),
          paidAt: payment === "pago" ? new Date() : null,
          paymentMethod: payment === "pago" ? method : null,
        });
      }
    }
  });
  revalidatePath("/agenda");
  revalidatePath("/hoje");
  revalidatePath("/devendo");
}

export async function deleteAppointment(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  const date = str(form, "date");
  await db.delete(appointments).where(and(eq(appointments.tenantId, tenant.id), eq(appointments.id, id)));
  revalidatePath("/agenda");
  redirect(`/agenda${isValidDateStr(date) ? `?dia=${date}` : ""}`);
}

// ───────────── Cobranças ─────────────

export async function createCharge(form: FormData) {
  const { tenant } = await requireAuth();
  const client = await ownedClient(tenant.id, str(form, "clientId"));
  const amountCents = parseMoney(str(form, "amount"));
  if (!client || amountCents <= 0) return;
  const due = str(form, "dueDate");
  await db.insert(charges).values({
    tenantId: tenant.id,
    clientId: client.id,
    description: str(form, "description") || "Valor em aberto",
    amountCents,
    dueDate: isValidDateStr(due) ? due : todayInTz(tenant.timezone),
  });
  revalidatePath("/devendo");
  redirect(str(form, "back") || "/devendo");
}

export async function markChargePaid(form: FormData) {
  const { tenant } = await requireAuth();
  const id = str(form, "id");
  await db
    .update(charges)
    .set({ paidAt: new Date(), paymentMethod: str(form, "method") || null })
    .where(and(eq(charges.tenantId, tenant.id), eq(charges.id, id), isNull(charges.paidAt)));
  revalidatePath("/devendo");
  revalidatePath("/hoje");
  revalidatePath("/clientes");
}

export async function undoPayment(form: FormData) {
  const { tenant } = await requireAuth();
  await db
    .update(charges)
    .set({ paidAt: null, paymentMethod: null })
    .where(and(eq(charges.tenantId, tenant.id), eq(charges.id, str(form, "id"))));
  revalidatePath("/devendo");
}

export async function deleteCharge(form: FormData) {
  const { tenant } = await requireAuth();
  await db.delete(charges).where(and(eq(charges.tenantId, tenant.id), eq(charges.id, str(form, "id"))));
  revalidatePath("/devendo");
}

// ───────────── Ajustes ─────────────

export async function saveSettings(form: FormData) {
  const { tenant } = await requireAuth();
  const name = str(form, "name");
  await db
    .update(tenants)
    .set({
      name: name || tenant.name,
      pixKey: str(form, "pixKey") || null,
      reminderTemplate: str(form, "reminderTemplate") || null,
      chargeTemplate: str(form, "chargeTemplate") || null,
    })
    .where(eq(tenants.id, tenant.id));
  revalidatePath("/", "layout");
  redirect("/ajustes?salvo=1");
}

import "server-only";
import { and, asc, desc, eq, gte, ilike, isNull, isNotNull, lt, sql, ne } from "drizzle-orm";
import { db, schema } from "@prumo/db";
import { addDays, dayRange, todayInTz } from "./format";

/**
 * Camada de leitura. Toda função recebe o tenantId (vindo da sessão)
 * e filtra por ele. Se um dia for usar RLS no Postgres, este é o lugar.
 */

const { clients, services, appointments, charges } = schema;

export async function appointmentsForDay(tenantId: string, tz: string, dateStr: string) {
  const { start, end } = dayRange(dateStr, tz);
  return db
    .select({
      a: appointments,
      clientName: clients.name,
      clientPhone: clients.phone,
    })
    .from(appointments)
    .innerJoin(clients, eq(clients.id, appointments.clientId))
    .where(
      and(
        eq(appointments.tenantId, tenantId),
        gte(appointments.startsAt, start),
        lt(appointments.startsAt, end),
      ),
    )
    .orderBy(asc(appointments.startsAt));
}

export async function countByDay(tenantId: string, tz: string, from: string, days: number) {
  const { start } = dayRange(from, tz);
  const end = dayRange(addDays(from, days), tz).start;
  const rows = await db
    .select({
      day: sql<string>`to_char(${appointments.startsAt} at time zone ${tz}, 'YYYY-MM-DD')`,
      n: sql<number>`count(*)::int`,
    })
    .from(appointments)
    .where(
      and(
        eq(appointments.tenantId, tenantId),
        gte(appointments.startsAt, start),
        lt(appointments.startsAt, end),
        ne(appointments.status, "cancelado"),
      ),
    )
    .groupBy(sql`1`);
  return Object.fromEntries(rows.map((r) => [r.day, r.n])) as Record<string, number>;
}

export async function getAppointment(tenantId: string, id: string) {
  const rows = await db
    .select({ a: appointments, client: clients })
    .from(appointments)
    .innerJoin(clients, eq(clients.id, appointments.clientId))
    .where(and(eq(appointments.tenantId, tenantId), eq(appointments.id, id)))
    .limit(1);
  return rows[0] ?? null;
}

const pendingSum = sql<number>`coalesce((
  select sum(c.amount_cents) from charges c
  where c.client_id = ${clients.id} and c.tenant_id = ${clients.tenantId} and c.paid_at is null
), 0)::int`;

export async function listClients(tenantId: string, q?: string) {
  return db
    .select({ c: clients, pending: pendingSum })
    .from(clients)
    .where(
      and(eq(clients.tenantId, tenantId), q ? ilike(clients.name, `%${q.replace(/[%_]/g, "")}%`) : undefined),
    )
    .orderBy(asc(sql`lower(${clients.name})`));
}

export async function clientOptions(tenantId: string) {
  return db
    .select({ id: clients.id, name: clients.name, phone: clients.phone })
    .from(clients)
    .where(eq(clients.tenantId, tenantId))
    .orderBy(asc(sql`lower(${clients.name})`));
}

export async function getClient(tenantId: string, id: string) {
  const c = await db.query.clients.findFirst({
    where: and(eq(clients.tenantId, tenantId), eq(clients.id, id)),
  });
  if (!c) return null;
  const [history, openCharges] = await Promise.all([
    db
      .select()
      .from(appointments)
      .where(and(eq(appointments.tenantId, tenantId), eq(appointments.clientId, id)))
      .orderBy(desc(appointments.startsAt))
      .limit(20),
    db
      .select()
      .from(charges)
      .where(and(eq(charges.tenantId, tenantId), eq(charges.clientId, id), isNull(charges.paidAt)))
      .orderBy(asc(charges.dueDate)),
  ]);
  return { client: c, history, openCharges };
}

export async function listServices(tenantId: string, onlyActive = false) {
  return db
    .select()
    .from(services)
    .where(and(eq(services.tenantId, tenantId), onlyActive ? eq(services.active, true) : undefined))
    .orderBy(desc(services.active), asc(services.name));
}

export async function openCharges(tenantId: string) {
  return db
    .select({ ch: charges, clientName: clients.name, clientPhone: clients.phone })
    .from(charges)
    .innerJoin(clients, eq(clients.id, charges.clientId))
    .where(and(eq(charges.tenantId, tenantId), isNull(charges.paidAt)))
    .orderBy(asc(charges.dueDate), asc(clients.name));
}

export async function recentPayments(tenantId: string, limit = 15) {
  return db
    .select({ ch: charges, clientName: clients.name })
    .from(charges)
    .innerJoin(clients, eq(clients.id, charges.clientId))
    .where(and(eq(charges.tenantId, tenantId), isNotNull(charges.paidAt)))
    .orderBy(desc(charges.paidAt))
    .limit(limit);
}

export async function moneySummary(tenantId: string, tz: string) {
  const today = todayInTz(tz);
  const monthStart = dayRange(today.slice(0, 8) + "01", tz).start;
  const [row] = await db
    .select({
      pending: sql<number>`coalesce(sum(${charges.amountCents}) filter (where ${charges.paidAt} is null), 0)::int`,
      overdue: sql<number>`coalesce(sum(${charges.amountCents}) filter (where ${charges.paidAt} is null and ${charges.dueDate} < ${today}), 0)::int`,
      debtors: sql<number>`count(distinct ${charges.clientId}) filter (where ${charges.paidAt} is null)::int`,
      receivedMonth: sql<number>`coalesce(sum(${charges.amountCents}) filter (where ${charges.paidAt} >= ${monthStart.toISOString()}), 0)::int`,
    })
    .from(charges)
    .where(eq(charges.tenantId, tenantId));
  return row;
}

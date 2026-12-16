import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@prumo/db";
import { requireAuth } from "@/lib/auth";
import { partsInTz } from "@prumo/core/format";

/** "Seus dados são seus": um CSV único (abre no Excel) com clientes, agenda e cobranças. */
export async function GET() {
  const { tenant } = await requireAuth();
  const { clients, appointments, charges } = schema;
  const tz = tenant.timezone;

  const [cl, ap, ch] = await Promise.all([
    db.select().from(clients).where(eq(clients.tenantId, tenant.id)).orderBy(asc(clients.name)),
    db
      .select({ a: appointments, client: clients.name })
      .from(appointments)
      .innerJoin(clients, and(eq(clients.id, appointments.clientId)))
      .where(eq(appointments.tenantId, tenant.id))
      .orderBy(asc(appointments.startsAt)),
    db
      .select({ c: charges, client: clients.name })
      .from(charges)
      .innerJoin(clients, eq(clients.id, charges.clientId))
      .where(eq(charges.tenantId, tenant.id))
      .orderBy(asc(charges.dueDate)),
  ]);

  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const row = (...cols: unknown[]) => cols.map(esc).join(";");
  const money = (c: number) => (c / 100).toFixed(2).replace(".", ",");

  const lines = [
    "CLIENTES",
    row("Nome", "Telefone", "Anotações", "Cadastrado em"),
    ...cl.map((c) => row(c.name, c.phone, c.notes, partsInTz(c.createdAt, tz).date)),
    "",
    "AGENDA",
    row("Data", "Hora", "Cliente", "Serviço", "Valor", "Situação", "Obs."),
    ...ap.map(({ a, client }) => {
      const p = partsInTz(a.startsAt, tz);
      return row(p.date, p.time, client, a.serviceName, money(a.priceCents), a.status, a.notes);
    }),
    "",
    "COBRANÇAS",
    row("Cliente", "Referente a", "Valor", "Vencimento", "Pago em", "Forma"),
    ...ch.map(({ c, client }) =>
      row(client, c.description, money(c.amountCents), c.dueDate, c.paidAt ? partsInTz(c.paidAt, tz).date : "em aberto", c.paymentMethod),
    ),
  ];

  // BOM para o Excel reconhecer acentos.
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prumo-dados.csv"`,
    },
  });
}

/**
 * Cria uma empresa de demonstração para mostrar o app a um cliente em potencial.
 *   npm run db:seed
 * Login: demo@prumo.app / demo123
 */
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, schema } from "@prumo/db";
import { NICHES, SEGMENTS, DEFAULT_CHARGE, DEFAULT_REMINDER } from "@prumo/core/niches";
import { addDays, todayInTz, zonedToUtc } from "@prumo/core/format";

const EMAIL = "demo@prumo.app";
const TZ = "America/Sao_Paulo";

async function main() {
  const old = await db.query.users.findFirst({ where: eq(schema.users.email, EMAIL) });
  if (old) await db.delete(schema.tenants).where(eq(schema.tenants.id, old.tenantId));

  const [t] = await db
    .insert(schema.tenants)
    .values({
      name: "Barbearia do Zé",
      segment: "salao",
      modules: [...NICHES.servicos.modules],
      pixKey: "(11) 98765-4321",
      reminderTemplate: DEFAULT_REMINDER,
      chargeTemplate: DEFAULT_CHARGE,
    })
    .returning();
  await db.insert(schema.users).values({
    tenantId: t.id,
    name: "José Carlos",
    email: EMAIL,
    passwordHash: await bcrypt.hash("demo123", 10),
  });
  const svcs = await db
    .insert(schema.services)
    .values(SEGMENTS.salao.starterServices.map((s) => ({ ...s, tenantId: t.id })))
    .returning();
  const people = [
    ["Carlos Henrique", "11987650001"],
    ["Marcos Vinícius", "11987650002"],
    ["Rafael Souza", "11987650003"],
    ["Pedro Almeida", "11987650004"],
    ["Lucas Ferreira", "11987650005"],
    ["André Lima", null],
  ] as const;
  const cl = await db
    .insert(schema.clients)
    .values(people.map(([name, phone]) => ({ tenantId: t.id, name, phone })))
    .returning();

  const today = todayInTz(TZ);
  const appt = (ci: number, si: number, day: string, time: string, status: schema.AppointmentStatus = "agendado") => ({
    tenantId: t.id,
    clientId: cl[ci].id,
    serviceId: svcs[si].id,
    serviceName: svcs[si].name,
    priceCents: svcs[si].priceCents,
    durationMin: svcs[si].durationMin,
    startsAt: zonedToUtc(day, time, TZ),
    status,
  });
  const done = await db
    .insert(schema.appointments)
    .values([
      appt(0, 0, today, "09:00", "concluido"),
      appt(1, 1, today, "10:30", "concluido"),
      appt(2, 0, today, "14:00"),
      appt(3, 2, today, "15:30"),
      appt(4, 0, today, "17:00"),
      appt(5, 1, addDays(today, 1), "09:30"),
      appt(0, 1, addDays(today, 1), "11:00"),
      appt(2, 0, addDays(today, -6), "16:00", "concluido"),
    ])
    .returning();

  await db.insert(schema.charges).values([
    { tenantId: t.id, clientId: cl[0].id, appointmentId: done[0].id, description: "Corte", amountCents: 4000, dueDate: today, paidAt: new Date(), paymentMethod: "Pix" },
    { tenantId: t.id, clientId: cl[1].id, appointmentId: done[1].id, description: "Barba", amountCents: 3000, dueDate: today },
    { tenantId: t.id, clientId: cl[2].id, appointmentId: done[7].id, description: "Corte", amountCents: 4000, dueDate: addDays(today, -6) },
    { tenantId: t.id, clientId: cl[2].id, description: "Pomada modeladora", amountCents: 3500, dueDate: addDays(today, -6) },
  ]);

  console.log(`Demo criada: ${EMAIL} / demo123`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

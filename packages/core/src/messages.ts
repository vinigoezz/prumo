import type { Tenant } from "@prumo/db/schema";
import { DEFAULT_CHARGE, DEFAULT_REMINDER } from "./niches";
import { brl, fillTemplate, friendlyDay, partsInTz, todayInTz, waLink } from "./format";

/** Monta os links de WhatsApp com mensagem pronta (wa.me — grátis, sem API). */

export function reminderLink(
  tenant: Tenant,
  a: { startsAt: Date; serviceName: string },
  client: { name: string; phone: string | null },
) {
  const { date, time } = partsInTz(a.startsAt, tenant.timezone);
  const day = friendlyDay(date, todayInTz(tenant.timezone)).toLowerCase();
  const msg = fillTemplate(tenant.reminderTemplate || DEFAULT_REMINDER, {
    cliente: firstName(client.name),
    servico: a.serviceName.toLowerCase(),
    quando: ["hoje", "amanhã", "ontem"].includes(day) ? day : `na ${day}`,
    hora: time,
    empresa: tenant.name,
  });
  return waLink(client.phone, msg);
}

export function chargeLink(tenant: Tenant, client: { name: string; phone: string | null }, totalCents: number) {
  const msg = fillTemplate(tenant.chargeTemplate || DEFAULT_CHARGE, {
    cliente: firstName(client.name),
    valor: brl(totalCents),
    empresa: tenant.name,
    pix: tenant.pixKey ? ` Pode pagar pelo Pix: ${tenant.pixKey}.` : "",
  });
  return waLink(client.phone, msg);
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0];
}

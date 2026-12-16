/** Utilitários de dinheiro, datas (com fuso da empresa) e WhatsApp. */

export function brl(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Aceita "40", "40,00", "R$ 1.250,50", "40.5" → centavos. */
export function parseMoney(input: string | null | undefined): number {
  if (!input) return 0;
  let s = String(input).replace(/[^\d,.-]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

/** Partes de data/hora de um instante, vistas no fuso da empresa. */
export function partsInTz(d: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  const hour = p.hour === "24" ? "00" : p.hour;
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${hour}:${p.minute}` };
}

/** "Hoje" no fuso da empresa, como YYYY-MM-DD. */
export function todayInTz(tz: string) {
  return partsInTz(new Date(), tz).date;
}

/** Converte data+hora locais da empresa ("2026-12-10", "14:30") para um Date (UTC). */
export function zonedToUtc(dateStr: string, timeStr: string, tz: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  // Descobre o deslocamento do fuso nesse instante e corrige.
  const seen = partsInTz(new Date(guess), tz);
  const [sy, sm, sd] = seen.date.split("-").map(Number);
  const [sh, smin] = seen.time.split(":").map(Number);
  const seenAsUtc = Date.UTC(sy, sm - 1, sd, sh, smin);
  return new Date(guess - (seenAsUtc - guess));
}

/** Intervalo [início, fim) de um dia local da empresa, em UTC. */
export function dayRange(dateStr: string, tz: string) {
  const start = zonedToUtc(dateStr, "00:00", tz);
  const next = addDays(dateStr, 1);
  return { start, end: zonedToUtc(next, "00:00", tz) };
}

export function addDays(dateStr: string, n: number) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function isValidDateStr(s: string | undefined | null): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "Hoje", "Amanhã", "Ontem" ou "quinta, 11 dez". */
export function friendlyDay(dateStr: string, today: string) {
  if (dateStr === today) return "Hoje";
  if (dateStr === addDays(today, 1)) return "Amanhã";
  if (dateStr === addDays(today, -1)) return "Ontem";
  const [y, m, d] = dateStr.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[wd]}, ${d} ${MONTHS[m - 1]}`;
}

export function shortDate(dateStr: string) {
  const [, m, d] = dateStr.split("-").map(Number);
  return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

/** Deixa só dígitos e garante o 55 do Brasil. Retorna null se não parecer telefone. */
export function waNumber(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = digits.replace(/^0+/, "");
  if (digits.length === 10 || digits.length === 11) digits = "55" + digits;
  if (digits.length < 12 || digits.length > 13) return null;
  return digits;
}

export function waLink(phone: string | null | undefined, message: string) {
  const n = waNumber(phone);
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

export function fillTemplate(tpl: string, vars: Record<string, string>) {
  return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

export function prettyPhone(phone: string | null | undefined) {
  if (!phone) return "";
  const d = phone.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return phone;
}

/** "quinta, 10 dez" (sem "Hoje"/"Amanhã"). */
export function weekdayDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[wd]}, ${d} ${MONTHS[m - 1]}`;
}

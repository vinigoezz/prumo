/**
 * Registro de nichos e módulos.
 *
 * O NÚCLEO (hoje, clientes, devendo, ajustes) existe para qualquer empresa.
 * Cada NICHO liga módulos extras. Para adicionar um nicho novo (ex.: "comercio"),
 * você cria os módulos dele e registra aqui — sem espalhar `if (nicho === ...)` pelo código.
 */

export type ModuleKey = "hoje" | "agenda" | "clientes" | "servicos" | "devendo" | "ajustes";

export const CORE_MODULES: ModuleKey[] = ["hoje", "clientes", "devendo", "ajustes"];

export const NICHES = {
  servicos: {
    label: "Serviços com horário marcado",
    modules: [...CORE_MODULES, "agenda", "servicos"] as ModuleKey[],
  },
} as const;

export type NicheKey = keyof typeof NICHES;

type SegmentPreset = {
  label: string;
  /** Como esse ramo chama um atendimento. */
  appointmentWord: string;
  /** Serviços criados automaticamente no cadastro — o dono não começa do zero. */
  starterServices: { name: string; priceCents: number; durationMin: number }[];
};

export const SEGMENTS: Record<string, SegmentPreset> = {
  salao: {
    label: "Salão / barbearia",
    appointmentWord: "Horário",
    starterServices: [
      { name: "Corte", priceCents: 4000, durationMin: 30 },
      { name: "Barba", priceCents: 3000, durationMin: 30 },
      { name: "Escova", priceCents: 5000, durationMin: 45 },
    ],
  },
  clinica: {
    label: "Clínica / consultório",
    appointmentWord: "Consulta",
    starterServices: [
      { name: "Consulta", priceCents: 15000, durationMin: 50 },
      { name: "Retorno", priceCents: 0, durationMin: 30 },
      { name: "Sessão", priceCents: 12000, durationMin: 50 },
    ],
  },
  oficina: {
    label: "Oficina / assistência técnica",
    appointmentWord: "Serviço",
    starterServices: [
      { name: "Revisão", priceCents: 25000, durationMin: 120 },
      { name: "Troca de óleo", priceCents: 12000, durationMin: 40 },
      { name: "Diagnóstico", priceCents: 8000, durationMin: 60 },
    ],
  },
  outro: {
    label: "Outro tipo de serviço",
    appointmentWord: "Atendimento",
    starterServices: [{ name: "Atendimento", priceCents: 10000, durationMin: 60 }],
  },
};

export function segmentOf(segment: string): SegmentPreset {
  return SEGMENTS[segment] ?? SEGMENTS.outro;
}

export function hasModule(tenant: { modules: string[] }, mod: ModuleKey) {
  return tenant.modules.includes(mod);
}

export const DEFAULT_REMINDER =
  "Olá, {cliente}! Passando para lembrar do seu horário de {servico} {quando} às {hora}, aqui na {empresa}. Até lá!";

export const DEFAULT_CHARGE =
  "Olá, {cliente}! Tudo bem? Consta um valor em aberto de {valor} aqui na {empresa}.{pix} Qualquer dúvida, é só chamar. Obrigado!";

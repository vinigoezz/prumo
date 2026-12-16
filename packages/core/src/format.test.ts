import { describe, expect, it } from "vitest";
import { addDays, brl, dayRange, fillTemplate, parseMoney, partsInTz, waLink, waNumber, zonedToUtc } from "./format";

const TZ = "America/Sao_Paulo";

describe("dinheiro (RN-07: valores em centavos)", () => {
  it("lê os jeitos comuns de digitar valor", () => {
    expect(parseMoney("40")).toBe(4000);
    expect(parseMoney("40,50")).toBe(4050);
    expect(parseMoney("R$ 1.250,90")).toBe(125090);
    expect(parseMoney("40.5")).toBe(4050);
    expect(parseMoney("")).toBe(0);
    expect(parseMoney("abc")).toBe(0);
  });

  it("formata em reais", () => {
    expect(brl(115000).replace(/\s/g, " ")).toBe("R$ 1.150,00");
  });
});

describe("datas no fuso da empresa (RN-07)", () => {
  it("converte hora local de São Paulo para UTC", () => {
    expect(zonedToUtc("2026-12-10", "14:30", TZ).toISOString()).toBe("2026-12-10T17:30:00.000Z");
  });

  it("volta do UTC para o dia e a hora locais", () => {
    expect(partsInTz(new Date("2026-12-11T02:30:00Z"), TZ)).toEqual({ date: "2026-12-10", time: "23:30" });
  });

  it("o dia local vai da meia-noite à meia-noite", () => {
    const { start, end } = dayRange("2026-12-10", TZ);
    expect(start.toISOString()).toBe("2026-12-10T03:00:00.000Z");
    expect(end.toISOString()).toBe("2026-12-11T03:00:00.000Z");
  });

  it("soma dias atravessando mês e ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("WhatsApp (RN-05 e RN-14)", () => {
  it("normaliza celular brasileiro para o formato internacional", () => {
    expect(waNumber("(11) 98765-4321")).toBe("5511987654321");
    expect(waNumber("011 98765-4321")).toBe("5511987654321");
    expect(waNumber("+55 11 98765-4321")).toBe("5511987654321");
    expect(waNumber("1234")).toBeNull();
  });

  it("monta o link wa.me com a mensagem pronta", () => {
    expect(waLink("11987654321", "Olá, Ana!")).toBe("https://wa.me/5511987654321?text=Ol%C3%A1%2C%20Ana!");
    expect(waLink(null, "oi")).toBeNull();
  });

  it("preenche as variáveis do modelo de mensagem", () => {
    expect(fillTemplate("Olá, {cliente}! Valor: {valor}.", { cliente: "Rafael", valor: "R$ 40,00" })).toBe(
      "Olá, Rafael! Valor: R$ 40,00.",
    );
  });
});

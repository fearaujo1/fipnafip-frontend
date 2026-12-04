import { afterEach, describe, expect, it, vi } from "vitest";

import {
  formatCurrency,
  generateId,
  getCurrencyDigits,
  getPreferenceErrors,
  initialData,
  isSameVehicle,
} from "@/components/onboarding/onboarding-data";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Valores em reais", () => {
  it("formata centavos e mantém vazio", () => {
    expect(formatCurrency("123456").replace(/\s/g, " ")).toBe("R$ 1.234,56");
    expect(formatCurrency("")).toBe("");
  });

  it.each([
    ["", ""],
    ["abc", ""],
    ["0", "0"],
    ["R$ 0,0", ""],
    ["R$ 0,00", "0"],
    ["R$ 0,012", "12"],
    ["R$ 1,0", "10"],
    ["12345678901234", "123456789012"],
  ])("extrai os dígitos de %j", (value, expected) => {
    expect(getCurrencyDigits(value)).toBe(expected);
  });
});

describe("generateId", () => {
  it("funciona sem crypto e não repete", () => {
    vi.stubGlobal("crypto", undefined);
    const ids = Array.from({ length: 100 }, generateId);
    expect(new Set(ids).size).toBe(100);
  });
});

describe("isSameVehicle", () => {
  it("ignora maiúsculas, acentos e espaços extras", () => {
    expect(
      isSameVehicle(
        { marca: "Fiat", modelo: " Grand  Siéna " },
        { marca: "Fiat", modelo: "grand siena" }
      )
    ).toBe(true);
  });

  it("diferencia marca e modelo", () => {
    const civic = { marca: "Honda", modelo: "Civic" };
    expect(isSameVehicle(civic, { marca: "Honda", modelo: "" })).toBe(false);
    expect(isSameVehicle(civic, { marca: "Fiat", modelo: "Civic" })).toBe(false);
  });
});

describe("getPreferenceErrors", () => {
  const valid = {
    ...initialData,
    veiculosDesejados: [{ id: "1", marca: "Honda", modelo: "" }],
  };

  it("exige só um veículo", () => {
    expect(getPreferenceErrors(valid)).toEqual({});
    expect(getPreferenceErrors(initialData).veiculos).toBeDefined();
  });

  it.each([
    ["ano", { anoMinimo: "201" }],
    ["ano", { anoMinimo: "2022", anoMaximo: "2020" }],
    ["preco", { precoMinimo: "1000000", precoMaximo: "999999" }],
  ])("acusa erro de %s", (key, values) => {
    expect(Object.keys(getPreferenceErrors({ ...valid, ...values }))).toEqual([
      key,
    ]);
  });

  it("aceita mínimo igual ao máximo", () => {
    expect(
      getPreferenceErrors({
        ...valid,
        anoMinimo: "2020",
        anoMaximo: "2020",
        precoMinimo: "100",
        precoMaximo: "100",
      })
    ).toEqual({});
  });
});

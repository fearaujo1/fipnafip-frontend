import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { button, choose, seed, stored } from "./onboarding-helpers";

const civic = { id: "1", marca: "Honda", modelo: "Civic" };

function setup(overrides: object = { veiculosDesejados: [civic] }) {
  seed(6, overrides);
  const user = userEvent.setup();
  return { user, ...render(<OnboardingForm />) };
}

const group = (name: string) => within(screen.getByRole("group", { name }));

describe("Etapa 6", () => {
  it("abre depois da etapa 5 e permite voltar", async () => {
    seed(5);
    const user = userEvent.setup();
    render(<OnboardingForm />);
    await user.click(button("Continuar"));
    expect(screen.getByText("Quais veículos você aceitaria?")).toBeInTheDocument();
    expect(stored().currentStep).toBe(6);
    await user.click(button("Voltar"));
    expect(screen.getByText("Valores e situação financeira")).toBeInTheDocument();
  });

  it("usa os padrões com dados antigos e exige um veículo", () => {
    setup({});
    expect(button("Continuar")).toBeDisabled();
    expect(screen.getByLabelText(/semelhantes/)).toBeChecked();
    expect(screen.getByLabelText(/com financiamento/)).not.toBeChecked();
    expect(screen.getByLabelText(/com débitos/)).not.toBeChecked();
  });

  it("adiciona veículo com e sem modelo", async () => {
    const { user } = setup({});
    expect(button("Adicionar veículo")).toBeDisabled();
    await choose(user, "Marca", "Toyota");
    await user.type(screen.getByLabelText("Modelo (opcional)"), "  Corolla ");
    await user.click(button("Adicionar veículo"));
    await choose(user, "Marca", "Jeep");
    await user.click(button("Adicionar veículo"));
    expect(screen.getByText("Qualquer modelo")).toBeInTheDocument();
    expect(stored().data.veiculosDesejados).toMatchObject([
      { marca: "Toyota", modelo: "Corolla" },
      { marca: "Jeep", modelo: "" },
    ]);
    expect(button("Continuar")).toBeEnabled();
  });

  it("recusa veículo repetido", async () => {
    const { user } = setup();
    await choose(user, "Marca", "Honda");
    await user.type(screen.getByLabelText("Modelo (opcional)"), "CIVIC");
    await user.click(button("Adicionar veículo"));
    expect(screen.getByRole("alert")).toHaveTextContent("já está na sua lista");
    expect(stored().data.veiculosDesejados).toHaveLength(1);
  });

  it("remove o veículo", async () => {
    const { user } = setup();
    await user.click(button("Remover Honda Civic"));
    expect(stored().data.veiculosDesejados).toEqual([]);
    expect(button("Continuar")).toBeDisabled();
  });

  it("limita a 5 veículos", () => {
    setup({
      veiculosDesejados: Array.from({ length: 6 }, (_, i) => ({
        ...civic,
        id: `${i}`,
        modelo: `Modelo ${i}`,
      })),
    });
    expect(screen.getByText("5/5")).toBeInTheDocument();
    expect(screen.queryByText("Adicionar veículo")).not.toBeInTheDocument();
  });

  it.each([
    [{ anoMinimo: "2022", anoMaximo: "2020" }, /ano mínimo não pode/],
    [{ anoMaximo: "20" }, /4 dígitos/],
    [{ precoMinimo: "200", precoMaximo: "100" }, /preço mínimo não pode/],
  ])("bloqueia filtros inválidos %j", (filters, message) => {
    setup({ veiculosDesejados: [civic], ...filters });
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    expect(button("Continuar")).toBeDisabled();
  });

  it("salva os filtros e mantém depois de recarregar", async () => {
    const { user, unmount } = setup();
    await user.type(screen.getByLabelText("Ano mínimo"), "2016a");
    await user.type(screen.getByLabelText("Preço máximo"), "12000000");
    await user.type(screen.getByLabelText(/Quilometragem máxima/), "90.000");
    await user.click(group("Câmbio").getByRole("button", { name: "CVT" }));
    await user.click(group("Câmbio").getByRole("button", { name: "Manual" }));
    await user.click(group("Câmbio").getByRole("button", { name: "CVT" }));
    await user.click(group("Combustível").getByRole("button", { name: "Flex" }));
    await user.click(
      group("Conservação mínima").getByRole("button", { name: "Bom" })
    );
    await user.click(screen.getByLabelText(/semelhantes/));
    await user.click(screen.getByLabelText(/com débitos/));
    unmount();
    render(<OnboardingForm />);
    expect(screen.getByLabelText("Ano mínimo")).toHaveValue("2016");
    expect(screen.getByLabelText("Preço máximo")).toHaveDisplayValue(
      /120\.000,00/
    );
    expect(
      group("Câmbio").getByRole("button", { name: "Manual" })
    ).toHaveAttribute("aria-pressed", "true");
    expect(stored().data).toMatchObject({
      kmMaxima: "90000",
      cambiosAceitos: ["manual"],
      combustiveisAceitos: ["flex"],
      conservacaoMinima: "bom",
      aceitaSemelhantes: false,
      aceitaDebitos: true,
    });
  });

  it.each([
    { veiculosDesejados: "x", cambiosAceitos: null, aceitaDebitos: "sim" },
    { veiculosDesejados: [null, { id: 1 }], combustiveisAceitos: {} },
  ])("não quebra com dados salvos estranhos %j", (overrides) => {
    setup(overrides);
    expect(stored().data.veiculosDesejados).toEqual([]);
    expect(stored().data.cambiosAceitos).toEqual([]);
    expect(stored().data.combustiveisAceitos).toEqual([]);
    expect(stored().data.aceitaDebitos).toBe(false);
  });
});

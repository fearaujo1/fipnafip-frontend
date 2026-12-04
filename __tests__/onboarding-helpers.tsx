import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

export const STORAGE_KEY = "fipnafip:onboarding";

export const validData = {
  cidade: "Londrina",
  estado: "PR",
  raio: "50",
  placa: "ABC1D23",
  marca: "Honda",
  modelo: "Civic",
  versao: "",
  anoFabricacao: "2018",
  anoModelo: "2019",
  quilometragem: "78000",
  cambio: "cvt",
  combustivel: "flex",
  cor: "Prata",
  conservacao: "bom",
  descricao: "Carro revisado e muito bem cuidado.",
  valorPretendido: "10000000",
  valorFipe: "9800000",
  possuiFinanciamento: "nao",
  saldoFinanciamento: "",
  possuiDebitos: "nao",
  valorDebitos: "",
  diferencaPagar: "0",
  diferencaReceber: "0",
};

export function seed(currentStep: unknown, overrides: object = {}) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep, data: { ...validData, ...overrides } })
  );
}

export function stored() {
  return JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
}

export const button = (name: string | RegExp) =>
  screen.getByRole("button", { name });

export async function choose(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  option: string
) {
  await user.click(screen.getByRole("combobox", { name: label }));
  await user.click(await screen.findByRole("option", { name: option }));
}

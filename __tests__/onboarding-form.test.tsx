import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import OnboardingPage from "@/app/(onboarding)/onboarding/page";
import { STORAGE_KEY, button, choose, seed, stored } from "./onboarding-helpers";

function setup() {
  const user = userEvent.setup({ applyAccept: false });
  const view = render(<OnboardingPage />);
  return { user, ...view };
}

const photo = (name: string, type = "image/png") =>
  new File(["conteudo"], name, { type });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Dados salvos", () => {
  it("começa na etapa 1 sem dados", () => {
    setup();
    expect(screen.getByText("1 de 7")).toBeInTheDocument();
    expect(button("Voltar")).toBeDisabled();
  });

  it.each(["{quebrado", "null"])("recupera de dados inválidos: %s", (value) => {
    window.localStorage.setItem(STORAGE_KEY, value);
    setup();
    expect(screen.getByText("1 de 7")).toBeInTheDocument();
  });

  it.each([0, -1, 99, 2.5, "2", null])(
    "volta para a etapa 1 se a etapa salva for %j",
    (step) => {
      seed(step);
      setup();
      expect(screen.getByText("1 de 7")).toBeInTheDocument();
      expect(screen.getByLabelText("Cidade")).toHaveValue("Londrina");
    }
  );

  it("completa campos que faltam em dados antigos", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ currentStep: 1, data: { cidade: "Curitiba" } })
    );
    setup();
    expect(screen.getByLabelText("Cidade")).toHaveValue("Curitiba");
    expect(stored().data.raio).toBe("50");
  });

  it("mantém o texto depois de recarregar", async () => {
    const { user, unmount } = setup();
    await user.type(screen.getByLabelText("Cidade"), "Maringá");
    unmount();
    setup();
    expect(screen.getByLabelText("Cidade")).toHaveValue("Maringá");
  });
});

describe("Etapa 1", () => {
  it.each(["cidade", "estado"])("exige %s", (field) => {
    seed(1, { [field]: "" });
    setup();
    expect(button("Continuar")).toBeDisabled();
  });

  it("avança com cidade e estado", async () => {
    const { user } = setup();
    expect(button("Continuar")).toBeDisabled();
    await user.type(screen.getByLabelText("Cidade"), "Londrina");
    await choose(user, "Estado", "PR");
    await user.click(button("Continuar"));
    expect(screen.getByText("Qual veículo você possui?")).toBeInTheDocument();
    expect(stored().data.estado).toBe("PR");
  });
});

describe("Etapa 2", () => {
  it.each(["placa", "marca", "modelo", "anoFabricacao", "anoModelo"])(
    "exige %s",
    (field) => {
      seed(2, { [field]: "" });
      setup();
      expect(button("Continuar")).toBeDisabled();
    }
  );

  it("formata a placa e limita o ano", async () => {
    seed(2, { placa: "", anoModelo: "" });
    const { user } = setup();
    await user.type(screen.getByLabelText("Placa do veículo"), "abc 1d23");
    await user.type(screen.getByLabelText("Ano do modelo"), "20199");
    expect(stored().data).toMatchObject({
      placa: "ABC1D23",
      anoModelo: "2019",
    });
  });

  it("volta e avança", async () => {
    seed(2);
    const { user } = setup();
    await user.click(button("Voltar"));
    expect(screen.getByText("Onde você está?")).toBeInTheDocument();
    await user.click(button("Continuar"));
    await user.click(button("Continuar"));
    expect(screen.getByText("Características do veículo")).toBeInTheDocument();
  });
});

describe("Etapa 3", () => {
  it.each(["quilometragem", "cambio", "combustivel", "cor", "conservacao"])(
    "exige %s",
    (field) => {
      seed(3, { [field]: "" });
      setup();
      expect(button("Continuar")).toBeDisabled();
    }
  );

  it("aceita só números na quilometragem e salva as escolhas", async () => {
    seed(3, { quilometragem: "", cambio: "", conservacao: "" });
    const { user } = setup();
    await user.type(screen.getByLabelText("Quilometragem atual"), "85.000a");
    await choose(user, "Câmbio", "Manual");
    await user.click(button(/Excelente/));
    expect(stored().data).toMatchObject({
      quilometragem: "85000",
      cambio: "manual",
      conservacao: "excelente",
    });
    await user.click(button("Continuar"));
    expect(screen.getByText("Fotos e Descrição")).toBeInTheDocument();
  });
});

describe("Etapa 4", () => {
  const photoInput = (container: HTMLElement) =>
    container.querySelector<HTMLInputElement>("#vehicle-photos")!;
  const files = (count: number) =>
    Array.from({ length: count }, (_, i) => photo(`${i}.png`));

  it("exige 3 fotos e avança", async () => {
    seed(4);
    const { user, container } = setup();
    await user.upload(photoInput(container), files(2));
    expect(screen.getByText(/Adicione mais 1 foto/)).toBeInTheDocument();
    expect(button("Continuar")).toBeDisabled();
    await user.upload(photoInput(container), files(1));
    await user.click(button("Continuar"));
    expect(screen.getByText("Valores e situação financeira")).toBeInTheDocument();
  });

  it("exige descrição de 20 caracteres", async () => {
    seed(4, { descricao: "curta" });
    const { user, container } = setup();
    await user.upload(photoInput(container), files(3));
    expect(button("Continuar")).toBeDisabled();
  });

  it("limita a 8 fotos", async () => {
    seed(4);
    const { user, container } = setup();
    await user.upload(photoInput(container), files(10));
    expect(screen.getByText("8/8")).toBeInTheDocument();
    expect(photoInput(container)).toBeNull();
  });

  it("recusa arquivos que não são imagem ou passam de 8 MB", async () => {
    seed(4);
    const { user, container } = setup();
    const large = photo("grande.png");
    Object.defineProperty(large, "size", { value: 8 * 1024 * 1024 + 1 });
    await user.upload(photoInput(container), [
      photo("a.txt", "text/plain"),
      large,
    ]);
    expect(
      screen.getByText("Selecione imagens com no máximo 8 MB cada.")
    ).toBeInTheDocument();
    expect(screen.getByText("0/8")).toBeInTheDocument();
  });

  it("troca a capa, exclui a foto e libera a memória", async () => {
    seed(4);
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    const { user, container } = setup();
    await user.upload(photoInput(container), files(3));
    const second = screen.getByRole("img", { name: "Foto 2 do veículo" });
    const url = second.style.backgroundImage;
    await user.click(screen.getAllByRole("button", { name: "Usar como capa" })[0]);
    expect(
      screen.getByRole("img", { name: "Foto 1 do veículo" }).style.backgroundImage
    ).toBe(url);
    await user.click(button("Excluir foto 1"));
    expect(screen.getByText("2/8")).toBeInTheDocument();
    expect(revoke).toHaveBeenCalledTimes(1);
  });

  it("nunca grava fotos no localStorage", async () => {
    seed(4);
    const { user, container } = setup();
    await user.upload(photoInput(container), files(3));
    await user.type(screen.getByLabelText("Descrição do veículo"), "!");
    const raw = window.localStorage.getItem(STORAGE_KEY)!;
    expect(raw).not.toMatch(/blob:|data:image|\.png/);
    expect(Object.keys(stored()).sort()).toEqual(["currentStep", "data", "paused", "published"]);
  });

  it("adiciona fotos sem usar crypto.randomUUID", async () => {
    const randomUUID = vi.fn(() => "id");
    vi.stubGlobal("crypto", { randomUUID });
    seed(4);
    const { user, container } = setup();
    await user.upload(photoInput(container), files(3));
    expect(screen.getByText("3/8")).toBeInTheDocument();
    expect(randomUUID).not.toHaveBeenCalled();
  });
});

describe("Etapa 5", () => {
  const yesNo = (index: number, label: string) =>
    screen.getAllByRole("button", { name: label })[index];

  it.each([
    "valorPretendido",
    "valorFipe",
    "possuiFinanciamento",
    "possuiDebitos",
    "diferencaPagar",
    "diferencaReceber",
  ])("exige %s", (field) => {
    seed(5, { [field]: "" });
    setup();
    expect(button("Continuar")).toBeDisabled();
  });

  it.each([
    ["possuiFinanciamento", "Saldo aproximado do financiamento"],
    ["possuiDebitos", "Valor aproximado dos débitos"],
  ])("pede o valor quando %s é sim", async (field, label) => {
    seed(5, { [field]: "sim" });
    const { user } = setup();
    expect(button("Continuar")).toBeDisabled();
    await user.type(screen.getByLabelText(label), "50000");
    expect(screen.getByLabelText(label)).toHaveDisplayValue(/R\$\s500,00/);
    expect(button("Continuar")).toBeEnabled();
  });

  it.each([
    ["Valor pretendido", "valorPretendido"],
    ["Valor de referência FIPE", "valorFipe"],
    ["Quanto aceita pagar", "diferencaPagar"],
    ["Quanto aceita receber", "diferencaReceber"],
  ])("formata e salva %s", async (label, field) => {
    seed(5, { [field]: "" });
    const { user } = setup();
    await user.type(screen.getByLabelText(label), "1234567");
    expect(screen.getByLabelText(label)).toHaveDisplayValue(/R\$\s12\.345,67/);
    expect(stored().data[field]).toBe("1234567");
  });

  it("permite apagar o valor inteiro", async () => {
    seed(5, { valorPretendido: "" });
    const { user } = setup();
    const input = screen.getByLabelText("Valor pretendido");
    await user.type(input, "12");
    await user.type(input, "{Backspace}{Backspace}");
    expect(input).toHaveValue("");
  });

  it("permite digitar e apagar zero na diferença", async () => {
    seed(5, { diferencaPagar: "" });
    const { user } = setup();
    const input = screen.getByLabelText("Quanto aceita pagar");
    await user.type(input, "0");
    expect(input).toHaveDisplayValue(/R\$\s0,00/);
    expect(button("Continuar")).toBeEnabled();
    await user.type(input, "{Backspace}");
    expect(input).toHaveValue("");
  });

  it.each(["valorPretendido", "valorFipe"])("recusa zero em %s", (field) => {
    seed(5, { [field]: "00" });
    setup();
    expect(button("Continuar")).toBeDisabled();
  });

  it.each([
    [0, "possuiFinanciamento", "saldoFinanciamento"],
    [1, "possuiDebitos", "valorDebitos"],
  ])("limpa o valor escondido ao escolher Não (%i)", async (index, flag, field) => {
    seed(5, { [flag]: "sim", [field]: "50000" });
    const { user } = setup();
    await user.click(yesNo(index, "Não"));
    expect(stored().data[flag]).toBe("nao");
    expect(stored().data[field]).toBe("");
  });

  it("mantém legíveis os botões Não e Sim", () => {
    seed(5);
    setup();
    for (const index of [0, 1]) {
      expect(yesNo(index, "Sim")).not.toHaveClass("text-primary-foreground");
    }
  });
});

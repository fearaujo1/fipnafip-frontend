import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getInvalidSteps,
  getPublicListing,
  initialData,
  maskPlate,
} from "@/components/onboarding/onboarding-data";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import animationData from "@/components/onboarding/success-check-fipnafip.json";
import {
  STORAGE_KEY,
  button,
  seed,
  stored,
  validData,
} from "./onboarding-helpers";

const player = vi.hoisted(() => ({
  loadAnimation: vi.fn(),
  goToAndStop: vi.fn(),
  destroy: vi.fn(),
}));
vi.mock("lottie-web/build/player/lottie_light", () => ({ default: player }));

const complete = {
  veiculosDesejados: [{ id: "1", marca: "Toyota", modelo: "Corolla" }],
};
const financial = {
  ...complete,
  possuiFinanciamento: "sim",
  saldoFinanciamento: "1234500",
  possuiDebitos: "sim",
  valorDebitos: "67800",
  diferencaPagar: "1500000",
  diferencaReceber: "900000",
};

beforeEach(() => {
  player.loadAnimation.mockReset().mockReturnValue(player);
  player.goToAndStop.mockClear();
  player.destroy.mockClear();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function setup(step = 7, overrides: object = complete) {
  seed(step, overrides);
  return { user: userEvent.setup(), ...render(<OnboardingForm />) };
}

type Setup = ReturnType<typeof setup>;

async function addPhotos({ user, container }: Setup, count = 3) {
  await user.click(button("Editar Fotos"));
  await user.upload(
    container.querySelector<HTMLInputElement>("#vehicle-photos")!,
    Array.from(
      { length: count },
      (_, i) => new File(["x"], `${i}.png`, { type: "image/png" })
    )
  );
  await user.click(button("Voltar para a revisão"));
}

async function publish(view: Setup) {
  await addPhotos(view);
  await view.user.click(screen.getByRole("checkbox"));
  await view.user.click(button("Publicar anúncio"));
}

const preview = () =>
  screen.getByRole("region", { name: "Como seu anúncio vai aparecer" });
const privatePart = () => screen.getByRole("region", { name: "Só você vê" });

describe("Dados públicos", () => {
  it("oculta parte da placa", () => {
    expect(maskPlate("ABC1D23")).toBe("ABC••••");
    expect(maskPlate("")).toBe("");
  });

  it("remove a placa dos textos, mesmo com hífen ou espaço", () => {
    const listing = getPublicListing({
      ...initialData,
      ...validData,
      descricao: "Placa abc-1d23 ou ABC 1D23.",
      versao: "ABC1D23",
    });
    expect(JSON.stringify(listing)).not.toMatch(/abc[\s-]?1d23/i);
  });

  it("contém só os campos públicos", () => {
    expect(
      Object.keys(getPublicListing({ ...initialData, ...validData })).sort()
    ).toEqual(
      [
        "nome", "local", "ano", "quilometragem", "cambio", "combustivel",
        "cor", "conservacao", "valorPretendido", "valorFipe", "descricao",
      ].sort()
    );
  });

  it("aponta todas as etapas incompletas", () => {
    expect(getInvalidSteps(initialData, 0)).toEqual([1, 2, 3, 4, 5, 6]);
    const data = { ...initialData, ...validData, ...complete };
    expect(getInvalidSteps(data, 2)).toEqual([4]);
    expect(getInvalidSteps(data, 3)).toEqual([]);
  });
});

describe("Etapa 7", () => {
  it("abre depois da etapa 6", async () => {
    const { user } = setup(6);
    await user.click(button("Continuar"));
    expect(screen.getByText("Revise seu anúncio")).toBeInTheDocument();
    expect(stored().currentStep).toBe(7);
  });

  it("mostra os dados públicos com os nomes certos", () => {
    setup();
    for (const text of [
      "Honda Civic", "Londrina - PR", "2018/2019", "78.000 km", "CVT", "Flex",
      "Prata", "Bom", /100\.000,00/, /98\.000,00/, validData.descricao,
    ]) {
      expect(within(preview()).getByText(text)).toBeInTheDocument();
    }
  });

  it("mostra dados privados só na parte privada", () => {
    setup(7, financial);
    expect(privatePart()).toHaveTextContent("ABC••••");
    expect(privatePart()).toHaveTextContent("Toyota Corolla");
    for (const value of [/12\.345,00/, /678,00/, /15\.000,00/, /9\.000,00/]) {
      expect(privatePart()).toHaveTextContent(value);
      expect(preview()).not.toHaveTextContent(value);
    }
    expect(preview()).not.toHaveTextContent("ABC");
    expect(document.body).not.toHaveTextContent("ABC1D23");
  });

  it("avisa que as fotos precisam ser adicionadas de novo", async () => {
    const { user } = setup();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "As fotos não ficam salvas ao recarregar"
    );
    await user.click(screen.getByRole("checkbox"));
    expect(button("Publicar anúncio")).toBeDisabled();
    await user.click(button("Completar Fotos"));
    expect(screen.getByText("Fotos e Descrição")).toBeInTheDocument();
  });

  it("bloqueia com 2 fotos", async () => {
    const view = setup();
    await addPhotos(view, 2);
    await view.user.click(screen.getByRole("checkbox"));
    expect(button("Publicar anúncio")).toBeDisabled();
  });

  it.each([
    [1, "cidade", "Localização"],
    [2, "modelo", "Meu veículo"],
    [3, "cor", "Características"],
    [5, "valorFipe", "Valores"],
  ])("lista a etapa %i incompleta", async (step, field, name) => {
    const { user } = setup(7, { ...complete, [field]: "" });
    await user.click(button(`Completar ${name}`));
    expect(screen.getByText(`${step} de 7`)).toBeInTheDocument();
  });

  it("edita e volta com o novo valor", async () => {
    const { user } = setup();
    await user.click(button("Editar Localização"));
    await user.clear(screen.getByLabelText("Cidade"));
    await user.type(screen.getByLabelText("Cidade"), "Maringá");
    await user.click(button("Voltar para a revisão"));
    expect(preview()).toHaveTextContent("Maringá - PR");
  });

  it("exige a confirmação", async () => {
    const view = setup();
    await addPhotos(view);
    expect(
      within(preview()).getByRole("img", { name: "Foto de capa" })
    ).toBeInTheDocument();
    expect(button("Publicar anúncio")).toBeDisabled();
    await view.user.click(screen.getByRole("checkbox"));
    expect(button("Publicar anúncio")).toBeEnabled();
  });
});

describe("Publicação", () => {
  it("abre o modal, avisa que é demonstração e toca uma vez", async () => {
    await publish(setup());
    const modal = screen.getByRole("dialog", { name: "Anúncio pronto!" });
    expect(modal).toHaveTextContent("ainda não foi enviado");
    expect(
      within(modal).getByRole("link", { name: "Ir para o meu painel" })
    ).toHaveAttribute("href", "/inicio");
    await waitFor(() =>
      expect(player.loadAnimation).toHaveBeenCalledWith(
        expect.objectContaining({ loop: false, autoplay: true })
      )
    );
    expect(stored().published).toBe(true);
  });

  it("nunca salva as fotos", async () => {
    await publish(setup());
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toMatch(
      /blob:|data:image|\.png/
    );
  });

  it.each(["Fechar", "Esc", "fora", "Editar anúncio"])(
    "fecha o modal: %s",
    async (how) => {
      const view = setup();
      await publish(view);
      await waitFor(() => expect(player.loadAnimation).toHaveBeenCalled());
      if (how === "Esc") await view.user.keyboard("{Escape}");
      else if (how === "fora")
        await view.user.click(
          document.querySelector('[data-slot="dialog-overlay"]')!
        );
      else await view.user.click(button(how));
      await waitFor(() =>
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      );
      expect(screen.getByRole("status")).toHaveTextContent("Anúncio pronto");
      expect(player.destroy).toHaveBeenCalled();
    }
  );

  it("depois de recarregar mostra o aviso, sem o modal", async () => {
    const view = setup();
    await publish(view);
    view.unmount();
    render(<OnboardingForm />);
    expect(screen.getByRole("status")).toHaveTextContent("Anúncio pronto");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("abrir o cadastro não reativa um anúncio pausado", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentStep: 7,
        published: true,
        paused: true,
        data: { ...validData, ...complete },
      })
    );
    render(<OnboardingForm />);
    expect(stored()).toMatchObject({ published: true, paused: true });
  });

  it("publicar de novo reativa um anúncio pausado", async () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ currentStep: 7, published: true, paused: true, data: { ...validData, ...complete } })
    );
    const view = { user: userEvent.setup(), ...render(<OnboardingForm />) };
    await publish(view);
    expect(stored()).toMatchObject({ published: true, paused: false });
  });

  it("editar um texto exige publicar de novo", async () => {
    const view = setup();
    await publish(view);
    await view.user.click(button("Editar anúncio"));
    await view.user.click(button("Editar Localização"));
    await view.user.type(screen.getByLabelText("Cidade"), "!");
    await view.user.click(button("Voltar para a revisão"));
    expect(stored().published).toBe(false);
    expect(button("Publicar anúncio")).toBeDisabled();
  });

  it.each(["Excluir foto 1", "Usar como capa"])(
    "mudar fotos exige publicar de novo: %s",
    async (action) => {
      const view = setup();
      await publish(view);
      await view.user.click(button("Editar anúncio"));
      await view.user.click(button("Editar Fotos"));
      await view.user.click(
        screen.getAllByRole("button", { name: action })[0]
      );
      expect(stored().published).toBe(false);
    }
  );

  it("adicionar foto exige publicar de novo", async () => {
    const view = setup();
    await publish(view);
    await view.user.click(button("Editar anúncio"));
    await addPhotos(view, 1);
    expect(stored().published).toBe(false);
  });

  it("só abrir uma etapa, sem mudar nada, mantém publicado", async () => {
    const view = setup();
    await publish(view);
    await view.user.click(button("Editar anúncio"));
    await view.user.click(button("Editar Valores"));
    await view.user.click(button("Voltar para a revisão"));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("dados antigos contam como não publicados", () => {
    setup();
    expect(stored().published).toBe(false);
  });
});

describe("Animação", () => {
  it("fica parada se a pessoa pede menos movimento", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    await publish(setup());
    await waitFor(() => expect(player.goToAndStop).toHaveBeenCalledWith(59, true));
    expect(player.loadAnimation).toHaveBeenCalledWith(
      expect.objectContaining({ autoplay: false })
    );
  });

  it("mostra um ícone se a animação falhar", async () => {
    player.loadAnimation.mockImplementation(() => {
      throw new Error("falhou");
    });
    await publish(setup());
    await waitFor(() =>
      expect(screen.queryByTestId("success-animation")).not.toBeInTheDocument()
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("não contém texto em inglês nem código", () => {
    const raw = JSON.stringify(animationData);
    expect(raw).not.toMatch(/"Successful"|\$bm_rt/);
  });
});

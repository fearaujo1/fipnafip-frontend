import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import MeusVeiculosPage from "@/app/(app)/meus-veiculos/page";
import InicioPage from "@/app/(app)/inicio/page";
import {
  getListingStatus,
  setListingPaused,
} from "@/components/my-vehicles/my-vehicles-data";
import {
  getStoredOnboarding,
  initialData,
  saveStoredOnboarding,
  type OnboardingData,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";

import { STORAGE_KEY, stored, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/meus-veiculos/" }));

const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "1500000",
  diferencaReceber: "500000",
  veiculosDesejados: [
    { id: "1", marca: "Volkswagen", modelo: "Polo" },
    { id: "2", marca: "Toyota", modelo: "" },
  ],
};

function seedListing(state: { currentStep?: number; published?: boolean; paused?: boolean } = {}) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep: 7, published: true, paused: false, ...state, data: owner })
  );
}

const base: StoredOnboarding = { currentStep: 7, published: true, paused: false, data: owner };

beforeEach(() => window.localStorage.clear());

describe("getListingStatus", () => {
  it("identifica cada situação do anúncio", () => {
    expect(getListingStatus(base)).toBe("publicado");
    expect(getListingStatus({ ...base, paused: true })).toBe("pausado");
    expect(getListingStatus({ ...base, published: false, currentStep: 3 })).toBe("rascunho");
    expect(getListingStatus({ ...base, published: false, currentStep: 1 })).toBe("sem_anuncio");
  });
});

describe("setListingPaused", () => {
  it("pausa e reativa um anúncio publicado", () => {
    expect(setListingPaused(base, true).paused).toBe(true);
    expect(setListingPaused({ ...base, paused: true }, false).paused).toBe(false);
  });

  it("não pausa um rascunho", () => {
    const draft = { ...base, published: false };
    expect(setListingPaused(draft, true)).toBe(draft);
  });
});

describe("armazenamento do anúncio pausado", () => {
  it("lê e grava a pausa", () => {
    saveStoredOnboarding({ ...base, paused: true });
    expect(stored().paused).toBe(true);
    expect(getStoredOnboarding().paused).toBe(true);
  });

  it("ignora pausa em anúncio não publicado ou com valor inválido", () => {
    seedListing({ published: false, paused: true });
    expect(getStoredOnboarding().paused).toBe(false);

    seedListing({ paused: "sim" as unknown as boolean });
    expect(getStoredOnboarding().paused).toBe(false);
  });

  it("aceita dados salvos antes da pausa existir", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ currentStep: 7, published: true, data: owner })
    );
    expect(getStoredOnboarding()).toMatchObject({ published: true, paused: false });
  });
});

describe("Página Meus veículos", () => {
  it("convida a anunciar quando não há veículo", () => {
    render(<MeusVeiculosPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Meus veículos" })).toBeInTheDocument();
    expect(screen.getByText("Você ainda não anunciou nenhum veículo")).toBeVisible();
    expect(screen.getByRole("link", { name: /Anunciar meu veículo/ })).toHaveAttribute(
      "href",
      "/onboarding"
    );
  });

  it("mostra o veículo publicado com valores, limites e veículos desejados", () => {
    seedListing();
    render(<MeusVeiculosPage />);

    const card = screen.getByRole("region", { name: "Honda Civic" });
    expect(within(card).getByText("Publicado")).toBeVisible();
    expect(within(card).getByText("2018/2019 · 78.000 km")).toBeVisible();
    expect(within(card).getByText(/Londrina - PR · trocas até 50 km/)).toBeVisible();
    expect(within(card).getByText("R$ 98.000,00")).toBeVisible();
    expect(within(card).getByText("R$ 15.000,00")).toBeVisible();
    expect(within(card).getByText("R$ 5.000,00")).toBeVisible();

    const desired = within(card).getByRole("list", { name: "Veículos desejados" });
    expect(within(desired).getByText("Volkswagen Polo")).toBeVisible();
    expect(within(desired).getByText("Toyota qualquer modelo")).toBeVisible();

    expect(within(card).getByRole("link", { name: "Editar" })).toHaveAttribute(
      "href",
      "/onboarding"
    );
  });

  it("nunca mostra a placa completa", () => {
    seedListing();
    const { container } = render(<MeusVeiculosPage />);
    expect(container).not.toHaveTextContent("ABC1D23");
    expect(screen.getByText(/Placa ABC••••/)).toBeVisible();
  });

  it("pausa e reativa o anúncio, salvando a escolha", async () => {
    seedListing();
    const user = userEvent.setup();
    render(<MeusVeiculosPage />);

    await user.click(screen.getByRole("button", { name: "Pausar anúncio" }));
    expect(screen.getByText("Pausado")).toBeVisible();
    expect(screen.getByText(/não aparece para outras pessoas/)).toBeVisible();
    expect(stored()).toMatchObject({ published: true, paused: true });

    await user.click(screen.getByRole("button", { name: "Reativar anúncio" }));
    expect(screen.getByText("Publicado")).toBeVisible();
    expect(stored().paused).toBe(false);
  });

  it("oferece continuar o cadastro de um rascunho, sem pausar", () => {
    seedListing({ published: false, currentStep: 4 });
    render(<MeusVeiculosPage />);

    expect(screen.getByText("Rascunho")).toBeVisible();
    expect(screen.getByRole("link", { name: "Continuar cadastro" })).toHaveAttribute(
      "href",
      "/onboarding"
    );
    expect(screen.queryByRole("button", { name: "Pausar anúncio" })).not.toBeInTheDocument();
  });

  it("só exclui depois da confirmação", async () => {
    seedListing();
    const user = userEvent.setup();
    render(<MeusVeiculosPage />);

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    const dialog = screen.getByRole("dialog", { name: "Excluir anúncio?" });
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    await user.click(screen.getByRole("button", { name: "Excluir anúncio" }));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.getByText("Você ainda não anunciou nenhum veículo")).toBeVisible();
  });
});

describe("Painel com anúncio pausado", () => {
  it("avisa que o anúncio está pausado", () => {
    seedListing({ paused: true });
    render(<InicioPage />);
    expect(screen.getByText("Pausado")).toBeVisible();
    expect(screen.getByText(/pausado e não aparece para outras pessoas/)).toBeVisible();
  });
});

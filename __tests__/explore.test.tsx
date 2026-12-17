import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ExplorarPage from "@/app/(app)/explorar/page";
import {
  canCompare,
  countActiveFilters,
  defaultFilters,
  exploreOpportunities,
  getFipeRangeError,
  matchesSearch,
  type ExploreFilters,
} from "@/components/explore/explore-data";
import {
  initialData,
  type OnboardingData,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import { mockOpportunities } from "@/lib/mock/opportunities";

import { STORAGE_KEY, choose, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/explorar/" }));

// Honda Civic com FIPE de R$ 98.000 que aceita até R$ 30.000 de volta e procura um Polo.
const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "3000000",
  diferencaReceber: "3000000",
  veiculosDesejados: [{ id: "1", marca: "Volkswagen", modelo: "Polo" }],
};

const published: StoredOnboarding = { currentStep: 7, published: true, paused: false, data: owner };
const noListing: StoredOnboarding = { ...published, published: false, currentStep: 1, data: initialData };

function explore(filters: Partial<ExploreFilters> = {}, stored = published) {
  return exploreOpportunities(mockOpportunities, { ...defaultFilters, ...filters }, stored);
}

const ids = (list: { id: string }[]) => list.map((item) => item.id);

function seedListing() {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep: 7, published: true, data: owner })
  );
}

function setup() {
  return { user: userEvent.setup(), ...render(<ExplorarPage />) };
}

const results = () => screen.getByRole("region", { name: /encontrados?$/ });
const cards = () => within(results()).queryAllByRole("listitem");
const searchBox = () => screen.getAllByRole("searchbox", { name: "Buscar por marca ou modelo" })[0];

describe("matchesSearch", () => {
  const polo = mockOpportunities[0];

  it("busca na marca, no modelo e na versão, sem diferenciar acentos e maiúsculas", () => {
    expect(matchesSearch(polo, "polo")).toBe(true);
    expect(matchesSearch(polo, "  VOLKSWAGEN   tsi ")).toBe(true);
    expect(matchesSearch(polo, "pólo")).toBe(true);
    expect(matchesSearch(polo, "polo onix")).toBe(false);
    expect(matchesSearch(polo, "")).toBe(true);
  });
});

describe("exploreOpportunities", () => {
  it("lista todos os veículos, dos mais compatíveis aos menos", () => {
    const list = explore();
    expect(list).toHaveLength(mockOpportunities.length);
    expect(list.map((item) => item.compatibilidade)).toEqual(
      [...mockOpportunities.map((item) => item.compatibilidade)].sort((a, b) => b - a)
    );
  });

  it("filtra pela faixa FIPE, inclusive nos valores exatos", () => {
    expect(ids(explore({ fipeMin: "8950000", fipeMax: "9230000" }))).toEqual(["op-1", "op-2"]);
    expect(ids(explore({ fipeMin: "15600000" }))).toEqual(["op-6", "op-10"]);
  });

  it("ignora uma faixa FIPE invertida e avisa", () => {
    const filters = { fipeMin: "9000000", fipeMax: "5000000" };
    expect(getFipeRangeError(filters)).toBe("O valor mínimo não pode ser maior que o máximo.");
    expect(explore(filters)).toHaveLength(mockOpportunities.length);
    expect(getFipeRangeError({ fipeMin: "5000000", fipeMax: "5000000" })).toBe("");
  });

  it("filtra pela distância", () => {
    expect(ids(explore({ distanciaMax: "10", ordem: "distancia" }))).toEqual(["op-4"]);
    expect(explore({ distanciaMax: "25" }).every((item) => item.distanciaKm <= 25)).toBe(true);
  });

  it("filtra pelos limites de volta e pelos modelos desejados", () => {
    expect(ids(explore({ apenasLimites: true }))).toEqual(["op-1", "op-2", "op-5"]);
    expect(ids(explore({ apenasDesejados: true }))).toEqual(["op-1"]);
  });

  it("calcula a volta só com anúncio publicado", () => {
    const [polo] = explore({ busca: "polo" });
    expect(polo).toMatchObject({
      diferenca: { tipo: "receber", valor: 850000 },
      desejado: true,
      dentroDosLimites: true,
    });

    const [semAnuncio] = explore({ busca: "polo" }, noListing);
    expect(semAnuncio).toMatchObject({ diferenca: null, desejado: false, dentroDosLimites: null });
  });

  it("sem anúncio, os filtros de comparação não escondem nada", () => {
    expect(canCompare(noListing)).toBe(false);
    expect(explore({ apenasLimites: false, apenasDesejados: false }, noListing)).toHaveLength(10);
  });

  it("ordena por distância e por valor FIPE", () => {
    const byDistance = explore({ ordem: "distancia" }).map((item) => item.distanciaKm);
    expect(byDistance).toEqual([...byDistance].sort((a, b) => a - b));

    expect(explore({ ordem: "menor_fipe" })[0].id).toBe("op-9");
    expect(explore({ ordem: "maior_fipe" })[0].id).toBe("op-10");
  });

  it("conta os filtros ativos, sem contar a ordenação", () => {
    expect(countActiveFilters(defaultFilters)).toBe(0);
    expect(countActiveFilters({ ...defaultFilters, busca: "  ", ordem: "distancia" })).toBe(0);
    expect(
      countActiveFilters({ ...defaultFilters, busca: "polo", fipeMax: "1", apenasLimites: true })
    ).toBe(3);
  });
});

describe("Página Explorar", () => {
  it("lista os veículos com link para os detalhes", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1, name: "Explorar" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "10 veículos encontrados" })).toBeInTheDocument();
    expect(cards()).toHaveLength(10);
    expect(within(cards()[0]).getByRole("link")).toHaveAttribute("href", "/veiculos/op-1");
    expect(cards()[0]).toHaveTextContent("Campinas - SP · 12 km de você");
  });

  it("busca por modelo e mostra o estado vazio", async () => {
    const { user } = setup();

    await user.type(searchBox(), "corolla");
    expect(screen.getByRole("heading", { name: "1 veículo encontrado" })).toBeInTheDocument();
    expect(cards()[0]).toHaveTextContent("Toyota Corolla");

    await user.type(searchBox(), " ferrari");
    expect(screen.getByText("Nenhum veículo encontrado")).toBeVisible();

    await user.click(within(results()).getByRole("button", { name: "Limpar filtros" }));
    expect(cards()).toHaveLength(10);
    expect(searchBox()).toHaveValue("");
  });

  it("filtra pela faixa FIPE digitada e avisa quando ela é inválida", async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText("FIPE mínima"), "15000000");
    expect((screen.getByLabelText("FIPE mínima") as HTMLInputElement).value).toMatch(/^R\$\s150\.000,00$/);
    expect(cards()).toHaveLength(2);

    await user.type(screen.getByLabelText("FIPE máxima"), "10000000");
    expect(screen.getByRole("alert")).toHaveTextContent("O valor mínimo não pode ser maior que o máximo.");
    expect(cards()).toHaveLength(10);
  });

  it("filtra pela distância e ordena", async () => {
    const { user } = setup();

    await choose(user, "Distância", "Até 25 km");
    expect(cards()).toHaveLength(5);

    await choose(user, "Ordenar por", "Mais próximos");
    expect(cards()[0]).toHaveTextContent("Fiat Argo");
  });

  it("sem anúncio publicado, desativa os filtros de comparação e convida a publicar", () => {
    setup();
    expect(screen.getByRole("checkbox", { name: /dentro dos meus limites/ })).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: /modelos que eu procuro/ })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Publique seu anúncio" })).toHaveAttribute("href", "/onboarding");
    expect(screen.queryByText(/Você recebe|Você paga/)).not.toBeInTheDocument();
  });

  it("com anúncio publicado, mostra a volta e filtra pelos limites", async () => {
    seedListing();
    const { user } = setup();

    expect(cards()[0]).toHaveTextContent(/Você recebe R\$\s8\.500,00/);
    expect(cards()[0]).toHaveTextContent("Você procura este modelo");
    expect(screen.getAllByText("Fora dos seus limites de volta")).toHaveLength(7);

    await user.click(screen.getByRole("checkbox", { name: /dentro dos meus limites/ }));
    expect(cards()).toHaveLength(3);
    expect(screen.queryByText("Fora dos seus limites de volta")).not.toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: /modelos que eu procuro/ }));
    expect(cards()).toHaveLength(1);
  });

  it("no celular, abre e fecha o painel de filtros mostrando quantos estão ativos", async () => {
    const { user } = setup();
    const toggle = screen.getByRole("button", { name: /^Filtros/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("complementary", { name: "Filtros" })).toHaveClass("hidden");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("complementary", { name: "Filtros" })).not.toHaveClass("hidden");

    await user.type(searchBox(), "polo");
    expect(toggle).toHaveTextContent("Filtros1");
  });

  it("nunca mostra a placa do próprio anúncio", () => {
    seedListing();
    const { container } = setup();
    expect(container).not.toHaveTextContent(/ABC.?1D23/i);
  });
});

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import InicioPage from "@/app/(app)/inicio/page";
import { describeDifference } from "@/components/dashboard/dashboard";
import {
  getCompatibleOpportunities,
  getDashboardStats,
  getTradeDifference,
  isDesiredVehicle,
  isWithinDistance,
  isWithinLimits,
} from "@/components/dashboard/dashboard-data";
import { getMatchGroups } from "@/components/matches/matches-data";
import { formatKm, initialData, type OnboardingData } from "@/components/onboarding/onboarding-data";
import { countUnread, getConversations } from "@/components/messages/messages-data";
import { mockConversations } from "@/lib/mock/conversations";
import { mockOpportunities } from "@/lib/mock/opportunities";

import { STORAGE_KEY, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/inicio/" }));

// Honda Civic com FIPE de R$ 98.000 que aceita até R$ 30.000 de volta.
const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "3000000",
  diferencaReceber: "3000000",
  veiculosDesejados: [],
};

function seedDashboard(published: boolean, overrides: Partial<OnboardingData> = {}, currentStep = 7) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep, published, data: { ...owner, ...overrides } })
  );
}

const names = (list: { vehicle: { modelo: string } }[]) => list.map((item) => item.vehicle.modelo);

describe("getTradeDifference", () => {
  it("quem tem o veículo mais barato paga a volta", () => {
    expect(getTradeDifference(9800000, 8950000)).toEqual({ tipo: "receber", valor: 850000 });
    expect(getTradeDifference(9800000, 12400000)).toEqual({ tipo: "pagar", valor: 2600000 });
    expect(getTradeDifference(5000000, 5000000)).toEqual({ tipo: "sem_volta", valor: 0 });
  });
});

describe("isWithinLimits", () => {
  const data = { ...owner, diferencaPagar: "100000", diferencaReceber: "0" };

  it("respeita o limite de cada lado, inclusive no valor exato", () => {
    expect(isWithinLimits({ tipo: "pagar", valor: 100000 }, data)).toBe(true);
    expect(isWithinLimits({ tipo: "pagar", valor: 100001 }, data)).toBe(false);
    expect(isWithinLimits({ tipo: "receber", valor: 1 }, data)).toBe(false);
    expect(isWithinLimits({ tipo: "sem_volta", valor: 0 }, data)).toBe(true);
  });

  it("trata limite vazio ou inválido como zero", () => {
    const empty = { ...owner, diferencaPagar: "", diferencaReceber: "abc" };
    expect(isWithinLimits({ tipo: "pagar", valor: 1 }, empty)).toBe(false);
    expect(isWithinLimits({ tipo: "receber", valor: 1 }, empty)).toBe(false);
  });
});

describe("isWithinDistance", () => {
  it("respeita a distância máxima escolhida", () => {
    expect(isWithinDistance(25, "25")).toBe(true);
    expect(isWithinDistance(26, "25")).toBe(false);
  });

  it("não limita quando a distância não foi informada", () => {
    expect(isWithinDistance(500, "")).toBe(true);
    expect(isWithinDistance(500, "abc")).toBe(true);
  });
});

describe("isDesiredVehicle", () => {
  const polo = { marca: "Volkswagen", modelo: "Polo" };

  it("compara modelo sem diferenciar acentos, espaços e maiúsculas", () => {
    expect(isDesiredVehicle(polo, [{ id: "1", marca: "Volkswagen", modelo: "  polo " }])).toBe(true);
    expect(isDesiredVehicle(polo, [{ id: "1", marca: "Volkswagen", modelo: "Virtus" }])).toBe(false);
  });

  it("aceita qualquer modelo quando só a marca foi escolhida", () => {
    expect(isDesiredVehicle(polo, [{ id: "1", marca: "Volkswagen", modelo: "" }])).toBe(true);
    expect(isDesiredVehicle(polo, [{ id: "1", marca: "Fiat", modelo: "" }])).toBe(false);
    expect(isDesiredVehicle(polo, [])).toBe(false);
  });
});

describe("getCompatibleOpportunities", () => {
  it("mantém só as trocas dentro dos limites, das mais compatíveis para as menos", () => {
    const result = getCompatibleOpportunities(owner, mockOpportunities);
    expect(names(result)).toEqual(["Polo", "Onix", "Corolla"]);
    expect(result[2].diferenca).toEqual({ tipo: "pagar", valor: 2600000 });
  });

  it("coloca os veículos desejados primeiro", () => {
    const result = getCompatibleOpportunities(
      { ...owner, veiculosDesejados: [{ id: "1", marca: "Toyota", modelo: "" }] },
      mockOpportunities
    );
    expect(names(result)).toEqual(["Corolla", "Polo", "Onix"]);
    expect(result.map((item) => item.desejado)).toEqual([true, false, false]);
  });

  it("descarta veículos além da distância máxima", () => {
    const result = getCompatibleOpportunities(
      { ...owner, raio: "25", diferencaPagar: "50000000", diferencaReceber: "50000000" },
      mockOpportunities
    );
    expect(result.every((item) => item.distanciaKm <= 25)).toBe(true);
    expect(names(result)).toEqual(["Polo", "HB20", "Argo", "Kwid", "Mobi"]);
  });

  it("não sugere nada sem valor FIPE", () => {
    expect(getCompatibleOpportunities({ ...owner, valorFipe: "" }, mockOpportunities)).toEqual([]);
  });

  it("nunca expõe placa nos dados fictícios", () => {
    for (const { vehicle } of mockOpportunities) {
      expect(vehicle).not.toHaveProperty("placa");
    }
  });
});

describe("getDashboardStats", () => {
  it("conta matches, interesses recebidos e mensagens não lidas", () => {
    const stored = { currentStep: 7, published: true, paused: false, data: owner };
    const groups = getMatchGroups(stored, mockOpportunities, {});
    const conversationsOf = (matches: typeof groups.matches) =>
      getConversations(matches, mockConversations, {});

    // Sem match, não há conversa e nem mensagem não lida.
    expect(getDashboardStats(groups, conversationsOf(groups.matches))).toEqual({
      matches: 0,
      interessesRecebidos: 1,
      mensagensNaoLidas: 0,
    });

    // Responder ao interesse recebido gera um match e libera as mensagens.
    const [received] = groups.recebidos;
    const afterMatch = getMatchGroups(stored, mockOpportunities, { [received.id]: "interessado" });
    expect(getDashboardStats(afterMatch, conversationsOf(afterMatch.matches))).toEqual({
      matches: 1,
      interessesRecebidos: 0,
      mensagensNaoLidas: 2,
    });
    expect(countUnread([])).toBe(0);
  });
});

describe("Formatação", () => {
  it("descreve a volta do ponto de vista do anunciante", () => {
    expect(describeDifference({ tipo: "receber", valor: 850000 })).toMatch(/^Você recebe R\$\s8\.500,00$/);
    expect(describeDifference({ tipo: "pagar", valor: 2600000 })).toMatch(/^Você paga R\$\s26\.000,00$/);
    expect(describeDifference({ tipo: "sem_volta", valor: 0 })).toBe("Troca sem volta");
  });

  it("formata quilometragem em texto ou número", () => {
    expect(formatKm("78000")).toBe("78.000 km");
    expect(formatKm(38000)).toBe("38.000 km");
    expect(formatKm("")).toBe("");
  });
});

describe("Dashboard /inicio", () => {
  it("convida a anunciar quando não há cadastro", () => {
    render(<InicioPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Boas-vindas ao FIPnaFIP" })).toBeVisible();
    expect(screen.getByRole("link", { name: /Anunciar meu veículo/ })).toHaveAttribute("href", "/onboarding");
    expect(screen.queryByRole("region", { name: "Oportunidades compatíveis" })).not.toBeInTheDocument();
  });

  it("pede para continuar quando o cadastro não foi publicado", () => {
    seedDashboard(false, {}, 4);
    render(<InicioPage />);
    expect(screen.getByText("Seu anúncio ainda não foi publicado")).toBeVisible();
    expect(screen.getByRole("link", { name: /Continuar cadastro/ })).toHaveAttribute("href", "/onboarding");
  });

  it("mostra resumo, anúncio e oportunidades do veículo publicado", () => {
    seedDashboard(true);
    render(<InicioPage />);

    expect(screen.getByRole("link", { name: "Matches: 0" })).toHaveAttribute("href", "/matches");
    expect(screen.getByRole("link", { name: "Interesses recebidos: 1" })).toHaveAttribute("href", "/matches");
    expect(screen.getByRole("link", { name: "Mensagens não lidas: 0" })).toHaveAttribute("href", "/mensagens");

    const listing = within(screen.getByRole("region", { name: "Seu anúncio" }));
    expect(listing.getByText("Honda Civic")).toBeVisible();
    expect(listing.getByText("2018/2019 · 78.000 km")).toBeVisible();
    expect(listing.getByText("Londrina - PR")).toBeVisible();
    expect(listing.getByText(/R\$\s98\.000,00/)).toBeVisible();
    expect(listing.getByRole("link", { name: "Editar" })).toHaveAttribute("href", "/onboarding");

    const list = within(screen.getByRole("region", { name: "Oportunidades compatíveis" }));
    const items = list.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Volkswagen Polo");
    expect(items[0]).toHaveTextContent("Tem interesse em você");
    expect(items[0]).toHaveTextContent("2021/2022 · 38.000 km · 12 km de você");
    expect(items[2]).toHaveTextContent(/Você paga R\$\s26\.000,00/);
    expect(list.getByRole("link", { name: /Ver todas as oportunidades \(3\)/ })).toHaveAttribute("href", "/matches");
  });

  it("nunca mostra a placa, nem quando ela aparece no texto do anúncio", () => {
    seedDashboard(true, { modelo: "Civic ABC-1D23" });
    const { container } = render(<InicioPage />);
    expect(container).not.toHaveTextContent(/ABC.?1D23/i);
    expect(screen.getByText("Honda Civic [placa oculta]")).toBeVisible();
  });

  it("explica quando nenhuma troca cabe nos limites", () => {
    seedDashboard(true, { diferencaPagar: "0", diferencaReceber: "0" });
    render(<InicioPage />);
    expect(screen.getByText("Nenhuma oportunidade por enquanto")).toBeVisible();
    expect(screen.getByRole("link", { name: "Ajustar valores" })).toHaveAttribute("href", "/onboarding");
    expect(screen.getByRole("link", { name: "Matches: 0" })).toBeVisible();
  });

  it("lembra que a FIPE é só referência", () => {
    seedDashboard(true);
    render(<InicioPage />);
    expect(screen.getByText(/FIPE é apenas uma referência/)).toBeVisible();
  });
});

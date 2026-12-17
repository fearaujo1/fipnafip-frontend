import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import InicioPage from "@/app/(app)/inicio/page";
import MatchesPage from "@/app/(app)/matches/page";
import VeiculoPage from "@/app/(app)/veiculos/[id]/page";
import { getInterestMessage } from "@/components/matches/interest-actions";
import {
  INTERESTS_KEY,
  getMatchGroups,
  getStoredDecisions,
  isMatch,
  saveDecision,
  type Decisions,
} from "@/components/matches/matches-data";
import {
  initialData,
  type OnboardingData,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import { getOpportunity } from "@/components/vehicle-details/vehicle-details-data";
import { mockOpportunities } from "@/lib/mock/opportunities";

import { STORAGE_KEY, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({
  usePathname: () => "/matches/",
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

// Honda Civic com FIPE de R$ 98.000, troca em até 50 km e até R$ 30.000 de volta.
// Compatíveis: Polo (op-1, tem interesse em você), Onix (op-2) e Corolla (op-5).
const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "3000000",
  diferencaReceber: "3000000",
  veiculosDesejados: [{ id: "1", marca: "Volkswagen", modelo: "Polo" }],
};

const published: StoredOnboarding = { currentStep: 7, published: true, paused: false, data: owner };

function seedListing(state: Partial<StoredOnboarding> = {}) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep: 7, published: true, paused: false, ...state, data: owner })
  );
}

function seedDecisions(decisions: Decisions) {
  window.localStorage.setItem(INTERESTS_KEY, JSON.stringify(decisions));
}

const ids = (list: { id: string }[]) => list.map((item) => item.id);
const groupsOf = (decisions: Decisions) => getMatchGroups(published, mockOpportunities, decisions);
const group = (name: string | RegExp) => screen.getByRole("region", { name });
const stored = () => JSON.parse(window.localStorage.getItem(INTERESTS_KEY) ?? "{}");

describe("Decisões salvas", () => {
  it("salva e desfaz decisões, guardando só ids", () => {
    expect(saveDecision("op-1", "interessado")).toEqual({ "op-1": "interessado" });
    expect(saveDecision("op-2", "recusado")).toEqual({ "op-1": "interessado", "op-2": "recusado" });
    expect(saveDecision("op-1", null)).toEqual({ "op-2": "recusado" });
    expect(window.localStorage.getItem(INTERESTS_KEY)).toBe('{"op-2":"recusado"}');
  });

  it("ignora valores inválidos e dados corrompidos", () => {
    seedDecisions({ "op-1": "interessado", "op-2": "talvez" } as unknown as Decisions);
    expect(getStoredDecisions()).toEqual({ "op-1": "interessado" });

    window.localStorage.setItem(INTERESTS_KEY, "[1, 2]");
    expect(getStoredDecisions()).toEqual({});

    window.localStorage.setItem(INTERESTS_KEY, "{quebrado");
    expect(getStoredDecisions()).toEqual({});
    expect(window.localStorage.getItem(INTERESTS_KEY)).toBeNull();
  });
});

describe("isMatch", () => {
  it("só há match com interesse dos dois lados", () => {
    const polo = getOpportunity("op-1")!; // tem interesse em você
    const onix = getOpportunity("op-2")!;
    expect(isMatch(polo, "interessado")).toBe(true);
    expect(isMatch(polo, undefined)).toBe(false);
    expect(isMatch(polo, "recusado")).toBe(false);
    expect(isMatch(onix, "interessado")).toBe(false);
  });
});

describe("getMatchGroups", () => {
  it("começa só com os interesses recebidos de trocas compatíveis", () => {
    expect(groupsOf({})).toMatchObject({
      matches: [],
      recebidos: [expect.objectContaining({ id: "op-1" })],
      enviados: [],
      recusados: [],
    });
  });

  it("separa matches, interesses enviados e recusas", () => {
    const groups = groupsOf({ "op-1": "interessado", "op-2": "interessado", "op-5": "recusado" });
    expect(ids(groups.matches)).toEqual(["op-1"]);
    expect(ids(groups.enviados)).toEqual(["op-2"]);
    expect(ids(groups.recusados)).toEqual(["op-5"]);
    expect(groups.recebidos).toEqual([]);
  });

  it("inclui respostas a veículos fora dos seus limites, com a volta calculada", () => {
    // Compass (tem interesse em você) e Hilux ficam fora dos limites.
    const groups = groupsOf({ "op-6": "interessado", "op-10": "recusado" });
    expect(ids(groups.matches)).toEqual(["op-6"]);
    expect(groups.matches[0].diferenca).toEqual({ tipo: "pagar", valor: 5800000 });
    expect(ids(groups.recusados)).toEqual(["op-10"]);
  });
});

describe("getInterestMessage", () => {
  it("explica cada situação", () => {
    const polo = getOpportunity("op-1")!;
    const onix = getOpportunity("op-2")!;
    expect(getInterestMessage(polo, "interessado")).toMatch(/^É um match!/);
    expect(getInterestMessage(onix, "interessado")).toMatch(/^Interesse enviado/);
    expect(getInterestMessage(onix, "recusado")).toMatch(/^Você recusou/);
    expect(getInterestMessage(polo, undefined)).toMatch(/já demonstrou interesse/);
    expect(getInterestMessage(onix, undefined)).toMatch(/^Demonstre interesse/);
  });
});

describe("Página Matches", () => {
  it("pede para publicar o anúncio antes", () => {
    render(<MatchesPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Matches" })).toBeInTheDocument();
    expect(screen.getByText("Publique seu anúncio para receber matches")).toBeVisible();
    expect(screen.getByRole("link", { name: /Anunciar meu veículo/ })).toHaveAttribute("href", "/onboarding");
  });

  it("aceitar um interesse recebido gera um match e libera a conversa", async () => {
    seedListing();
    const user = userEvent.setup();
    render(<MatchesPage />);

    expect(within(group(/^Matches/)).getByText(/Nenhum match ainda/)).toBeVisible();
    const received = group(/^Têm interesse em você/);
    expect(within(received).getByRole("link", { name: /Volkswagen Polo/ })).toHaveAttribute(
      "href",
      "/veiculos/op-1"
    );

    await user.click(within(received).getByRole("button", { name: "Tenho interesse no Volkswagen Polo" }));

    const matches = group(/^Matches/);
    expect(within(matches).getByText(/Volkswagen Polo/)).toBeVisible();
    expect(within(matches).getByRole("link", { name: "Conversar" })).toHaveAttribute("href", "/mensagens/op-1");
    expect(within(group(/^Têm interesse em você/)).getByText(/Ninguém novo/)).toBeVisible();
    expect(stored()).toEqual({ "op-1": "interessado" });

    await user.click(screen.getByRole("button", { name: "Cancelar interesse no Volkswagen Polo" }));
    expect(within(group(/^Matches/)).getByText(/Nenhum match ainda/)).toBeVisible();
    expect(stored()).toEqual({});
  });

  it("recusar move para Recusados e pode ser desfeito", async () => {
    seedListing();
    const user = userEvent.setup();
    render(<MatchesPage />);

    expect(screen.queryByRole("region", { name: /^Recusados/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Recusar troca com o Volkswagen Polo" }));
    expect(within(group(/^Recusados/)).getByText(/Volkswagen Polo/)).toBeVisible();
    expect(stored()).toEqual({ "op-1": "recusado" });

    await user.click(screen.getByRole("button", { name: "Desfazer recusa do Volkswagen Polo" }));
    expect(screen.queryByRole("region", { name: /^Recusados/ })).not.toBeInTheDocument();
    expect(within(group(/^Têm interesse em você/)).getByText(/Volkswagen Polo/)).toBeVisible();
  });

  it("mostra os interesses que aguardam resposta", () => {
    seedListing();
    seedDecisions({ "op-2": "interessado" });
    render(<MatchesPage />);
    expect(within(group(/^Aguardando resposta/)).getByText(/Chevrolet Onix/)).toBeVisible();
  });

  it("avisa quando o anúncio está pausado", () => {
    seedListing({ paused: true });
    render(<MatchesPage />);
    expect(screen.getByText(/Seu anúncio está pausado/)).toBeVisible();
  });
});

describe("Interesse na página de detalhes", () => {
  async function renderDetails(id: string) {
    const params = { params: Promise.resolve({ id }) } as PageProps<"/veiculos/[id]">;
    return render(await VeiculoPage(params));
  }

  it("sem anúncio publicado, pede para publicar", async () => {
    await renderDetails("op-2");
    const section = within(group("Gostou da troca?"));
    expect(section.getByText(/Publique seu anúncio para demonstrar interesse/)).toBeVisible();
    expect(section.queryByRole("button")).not.toBeInTheDocument();
  });

  it("demonstrar interesse sem reciprocidade aguarda resposta", async () => {
    seedListing();
    const user = userEvent.setup();
    await renderDetails("op-2");

    const section = within(group("Gostou da troca?"));
    await user.click(section.getByRole("button", { name: "Tenho interesse no Chevrolet Onix" }));
    expect(section.getByRole("status")).toHaveTextContent(/^Interesse enviado/);
    expect(section.queryByRole("link", { name: "Conversar" })).not.toBeInTheDocument();
    expect(stored()).toEqual({ "op-2": "interessado" });
  });

  it("com interesse recebido, demonstrar interesse gera um match", async () => {
    seedListing();
    const user = userEvent.setup();
    await renderDetails("op-1");

    const section = within(group("Gostou da troca?"));
    expect(section.getByRole("status")).toHaveTextContent(/já demonstrou interesse/);
    await user.click(section.getByRole("button", { name: "Tenho interesse no Volkswagen Polo" }));
    expect(section.getByRole("status")).toHaveTextContent(/^É um match!/);
    expect(section.getByRole("link", { name: "Conversar" })).toHaveAttribute("href", "/mensagens/op-1");
  });

  it("recusar e desfazer", async () => {
    seedListing();
    const user = userEvent.setup();
    await renderDetails("op-2");

    const section = within(group("Gostou da troca?"));
    await user.click(section.getByRole("button", { name: "Recusar troca com o Chevrolet Onix" }));
    expect(section.getByRole("status")).toHaveTextContent(/^Você recusou/);
    await user.click(section.getByRole("button", { name: "Desfazer recusa do Chevrolet Onix" }));
    expect(section.getByRole("button", { name: "Tenho interesse no Chevrolet Onix" })).toBeVisible();
    expect(stored()).toEqual({});
  });

  it("o botão Voltar retorna para a página anterior", async () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    vi.spyOn(window.history, "length", "get").mockReturnValue(3);
    const user = userEvent.setup();
    await renderDetails("op-1");

    await user.click(screen.getByRole("link", { name: "Voltar" }));
    expect(back).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });
});

describe("Painel com decisões", () => {
  it("conta o match e esconde as trocas recusadas", () => {
    seedListing();
    seedDecisions({ "op-1": "interessado", "op-2": "recusado" });
    render(<InicioPage />);

    expect(screen.getByRole("link", { name: "Matches: 1" })).toHaveAttribute("href", "/matches");
    expect(screen.getByRole("link", { name: "Interesses recebidos: 0" })).toBeVisible();
    const list = within(screen.getByRole("region", { name: "Oportunidades compatíveis" }));
    expect(list.queryByText(/Chevrolet Onix/)).not.toBeInTheDocument();
    expect(list.getByText(/Volkswagen Polo/)).toBeVisible();
  });
});

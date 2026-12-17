import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import InicioPage from "@/app/(app)/inicio/page";
import VeiculoPage, {
  dynamicParams,
  generateMetadata,
  generateStaticParams,
} from "@/app/(app)/veiculos/[id]/page";
import { getPageTitle } from "@/components/app-shell/app-topbar";
import {
  initialData,
  type OnboardingData,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import {
  getCompatibility,
  getOpportunity,
} from "@/components/vehicle-details/vehicle-details-data";
import { mockOpportunities } from "@/lib/mock/opportunities";

import { STORAGE_KEY, validData } from "./onboarding-helpers";

const navigation = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/veiculos/op-1/",
  notFound: navigation.notFound,
}));

// Honda Civic com FIPE de R$ 98.000, troca em até 50 km e até R$ 30.000 de volta.
const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "3000000",
  diferencaReceber: "3000000",
  veiculosDesejados: [{ id: "1", marca: "Volkswagen", modelo: "Polo" }],
};

const published: StoredOnboarding = { currentStep: 7, published: true, paused: false, data: owner };

const polo = getOpportunity("op-1")!; // FIPE R$ 89.500, a 12 km
const hilux = getOpportunity("op-10")!; // FIPE R$ 239.000, a 58 km

const params = (id: string) => ({ params: Promise.resolve({ id }) });

async function renderPage(id: string) {
  return render(await VeiculoPage(params(id) as PageProps<"/veiculos/[id]">));
}

function seedListing(isPublished = true, overrides: Partial<OnboardingData> = {}) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep: 7, published: isPublished, data: { ...owner, ...overrides } })
  );
}

beforeEach(() => window.localStorage.clear());

describe("getOpportunity", () => {
  it("encontra a oportunidade pelo id", () => {
    expect(getOpportunity("op-1")?.vehicle.modelo).toBe("Polo");
    expect(getOpportunity("nao-existe")).toBeNull();
  });
});

describe("Geração estática", () => {
  it("gera uma página por oportunidade e nenhuma outra", () => {
    expect(generateStaticParams()).toEqual(mockOpportunities.map(({ id }) => ({ id })));
    expect(dynamicParams).toBe(false);
  });

  it("usa o veículo no título da aba", async () => {
    expect(await generateMetadata(params("op-1") as PageProps<"/veiculos/[id]">)).toEqual({
      title: "Volkswagen Polo | FIPnaFIP",
    });
  });
});

describe("getCompatibility", () => {
  it("não compara sem anúncio publicado ou sem FIPE", () => {
    expect(getCompatibility({ ...published, published: false }, polo)).toBeNull();
    expect(getCompatibility({ ...published, data: { ...owner, valorFipe: "" } }, polo)).toBeNull();
  });

  it("explica uma troca dentro dos limites", () => {
    const result = getCompatibility(published, polo)!;
    expect(result.diferenca).toEqual({ tipo: "receber", valor: 850000 });
    expect(result.desejado).toBe(true);
    expect(result.reasons.map((reason) => reason.ok)).toEqual([true, true, true]);
    expect(result.reasons[0].text).toBe("Está na lista de veículos que você procura.");
    expect(result.reasons[1].text).toBe("Fica a cerca de 12 km de você, dentro dos 50 km que você aceita.");
    expect(result.reasons[2].text).toMatch(/Você receberia R\$\s8\.500,00 de volta, dentro do limite de R\$\s30\.000,00\./);
  });

  it("aponta o que fica fora dos limites", () => {
    const result = getCompatibility(published, hilux)!;
    expect(result.desejado).toBe(false);
    expect(result.reasons).toHaveLength(2);
    expect(result.reasons.every((reason) => !reason.ok)).toBe(true);
    expect(result.reasons[0].text).toBe("Fica a cerca de 58 km de você, além dos 50 km que você aceita.");
    expect(result.reasons[1].text).toMatch(/Você pagaria R\$\s141\.000,00 de volta, acima do limite de R\$\s30\.000,00\./);
  });

  it("trata limite vazio como zero e troca sem volta como compatível", () => {
    const noLimit = { ...published, data: { ...owner, diferencaPagar: "" } };
    expect(getCompatibility(noLimit, hilux)!.reasons[1].text).toMatch(/acima do limite de R\$\s0,00/);

    const sameFipe = { ...published, data: { ...owner, valorFipe: String(polo.vehicle.valorFipe) } };
    const result = getCompatibility(sameFipe, polo)!;
    expect(result.diferenca.tipo).toBe("sem_volta");
    expect(result.reasons.at(-1)).toEqual({ ok: true, text: "Pela FIPE, a troca é sem volta." });
  });

  it("não limita a distância quando ela não foi informada", () => {
    const result = getCompatibility({ ...published, data: { ...owner, raio: "" } }, hilux)!;
    expect(result.reasons[0]).toEqual({ ok: true, text: "Fica a cerca de 58 km de você." });
  });
});

describe("Página de detalhes do veículo", () => {
  it("mostra a ficha, a descrição e a localização aproximada", async () => {
    await renderPage("op-1");

    expect(
      screen.getByRole("heading", { level: 1, name: "Volkswagen Polo Highline 1.0 TSI" })
    ).toBeInTheDocument();
    expect(screen.getByText("Tem interesse em você")).toBeVisible();
    expect(screen.getByText("Campinas - SP · cerca de 12 km de você")).toBeVisible();

    const specs = within(screen.getByRole("region", { name: "Ficha do veículo" }));
    for (const value of ["2021/2022", "38.000 km", "Automático", "Flex", "Branco", "Excelente"]) {
      expect(specs.getByText(value)).toBeVisible();
    }
    expect(screen.getByText(/Único dono, todas as revisões/)).toBeVisible();
    expect(screen.getByText(/R\$\s89\.500,00/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", "/inicio");
  });

  it("convida a publicar quando ainda não há anúncio", async () => {
    await renderPage("op-1");
    const section = within(screen.getByRole("region", { name: "Compatibilidade" }));
    expect(section.getByText(/Publique seu anúncio/)).toBeVisible();
    expect(section.getByRole("link", { name: /Anunciar meu veículo/ })).toHaveAttribute("href", "/onboarding");
  });

  it("mostra a volta e os motivos da compatibilidade com o anúncio publicado", async () => {
    seedListing();
    await renderPage("op-1");

    const section = within(screen.getByRole("region", { name: "Compatibilidade" }));
    expect(section.getByText("94%")).toBeVisible();
    expect(section.getByText(/Você recebe R\$\s8\.500,00/)).toBeVisible();
    expect(section.getByText("Você procura este modelo")).toBeVisible();

    const reasons = section.getByRole("list", { name: "Motivos da compatibilidade" });
    expect(within(reasons).getAllByRole("listitem")).toHaveLength(3);
    expect(within(reasons).getAllByLabelText("Atende")).toHaveLength(3);
  });

  it("marca o que não atende", async () => {
    seedListing();
    await renderPage("op-10");
    const reasons = screen.getByRole("list", { name: "Motivos da compatibilidade" });
    expect(within(reasons).getAllByLabelText("Não atende")).toHaveLength(2);
  });

  it("nunca mostra a placa do próprio anúncio", async () => {
    seedListing();
    const { container } = await renderPage("op-1");
    expect(container).not.toHaveTextContent(/ABC.?1D23/i);
  });

  it("responde com página não encontrada para um id desconhecido", async () => {
    await expect(renderPage("nao-existe")).rejects.toThrow("NEXT_NOT_FOUND");
    expect(navigation.notFound).toHaveBeenCalled();
  });

  it("mostra o título na barra superior", () => {
    expect(getPageTitle("/veiculos/op-1/")).toBe("Detalhes do veículo");
  });
});

describe("Painel", () => {
  it("cada oportunidade abre a página de detalhes", () => {
    seedListing(true, { veiculosDesejados: [] });
    render(<InicioPage />);
    const list = within(screen.getByRole("region", { name: "Oportunidades compatíveis" }));
    const first = list.getAllByRole("listitem")[0];
    expect(within(first).getByRole("link")).toHaveAttribute("href", "/veiculos/op-1");
  });
});

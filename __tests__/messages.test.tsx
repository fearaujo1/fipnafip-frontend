import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import InicioPage from "@/app/(app)/inicio/page";
import ConversaPage, {
  dynamicParams,
  generateStaticParams,
} from "@/app/(app)/mensagens/[id]/page";
import MensagensPage from "@/app/(app)/mensagens/page";
import MeusVeiculosPage from "@/app/(app)/meus-veiculos/page";
import { getCompatibleOpportunities } from "@/components/dashboard/dashboard-data";
import { INTERESTS_KEY, type Decisions } from "@/components/matches/matches-data";
import {
  MAX_MESSAGE_LENGTH,
  MESSAGES_KEY,
  cleanMessage,
  countUnread,
  formatMessageDate,
  formatMessageStamp,
  getConversations,
  getStoredConversations,
  markAsRead,
  sendMessage,
} from "@/components/messages/messages-data";
import {
  initialData,
  type OnboardingData,
} from "@/components/onboarding/onboarding-data";
import { mockConversations } from "@/lib/mock/conversations";
import { mockOpportunities } from "@/lib/mock/opportunities";

import { STORAGE_KEY, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({
  usePathname: () => "/mensagens/",
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

// Honda Civic com FIPE de R$ 98.000 e até R$ 30.000 de volta.
// O Polo (op-1) já tem interesse em você e duas mensagens esperando o match.
const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "3000000",
  diferencaReceber: "3000000",
};

function seedListing(published = true) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep: 7, published, paused: false, data: owner })
  );
}

function seedDecisions(decisions: Decisions) {
  window.localStorage.setItem(INTERESTS_KEY, JSON.stringify(decisions));
}

const compatible = getCompatibleOpportunities(owner, mockOpportunities);
const polo = compatible.find((item) => item.id === "op-1")!;
const onix = compatible.find((item) => item.id === "op-2")!;
const storedMessages = () => JSON.parse(window.localStorage.getItem(MESSAGES_KEY) ?? "{}");

async function renderChat(id: string) {
  const params = { params: Promise.resolve({ id }) } as PageProps<"/mensagens/[id]">;
  return render(await ConversaPage(params));
}

describe("Mensagens salvas", () => {
  it("envia mensagens só com texto e marca a conversa como lida", () => {
    const now = new Date("2026-12-17T12:00:00-03:00");
    const result = sendMessage("op-1", "  Olá!  ", now);

    expect(result["op-1"]).toEqual({
      enviadas: [
        { id: expect.any(String), autor: "voce", texto: "Olá!", enviadaEm: now.toISOString() },
      ],
      lida: true,
    });
    expect(storedMessages()).toEqual(result);
  });

  it("não envia mensagem vazia e limita o tamanho", () => {
    expect(sendMessage("op-1", "   ")).toEqual({});
    expect(cleanMessage("a".repeat(MAX_MESSAGE_LENGTH + 50))).toHaveLength(MAX_MESSAGE_LENGTH);
  });

  it("não usa crypto.randomUUID", () => {
    const randomUUID = vi.fn(() => "id");
    vi.stubGlobal("crypto", { randomUUID });
    sendMessage("op-1", "Oi");
    expect(randomUUID).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("marca como lida sem perder as mensagens enviadas", () => {
    sendMessage("op-1", "Oi");
    window.localStorage.setItem(
      MESSAGES_KEY,
      JSON.stringify({ "op-1": { ...storedMessages()["op-1"], lida: false } })
    );
    const result = markAsRead("op-1");
    expect(result["op-1"].lida).toBe(true);
    expect(result["op-1"].enviadas).toHaveLength(1);
  });

  it("ignora mensagens inválidas e dados corrompidos", () => {
    window.localStorage.setItem(
      MESSAGES_KEY,
      JSON.stringify({
        "op-1": {
          enviadas: [
            { id: "1", autor: "voce", texto: "ok", enviadaEm: "2026-12-17T10:00:00Z" },
            { id: "2", autor: "outro", texto: "falsa", enviadaEm: "2026-12-17T10:00:00Z" },
            { id: "3", autor: "voce", texto: "sem data", enviadaEm: "ontem" },
          ],
          lida: "sim",
        },
        "op-2": null,
      })
    );
    expect(getStoredConversations()).toEqual({
      "op-1": {
        enviadas: [{ id: "1", autor: "voce", texto: "ok", enviadaEm: "2026-12-17T10:00:00Z" }],
        lida: false,
      },
    });

    window.localStorage.setItem(MESSAGES_KEY, "{quebrado");
    expect(getStoredConversations()).toEqual({});
    expect(window.localStorage.getItem(MESSAGES_KEY)).toBeNull();
  });
});

describe("getConversations", () => {
  it("cria uma conversa por match, com as mensagens recebidas não lidas", () => {
    const [conversation] = getConversations([polo], mockConversations, {});
    expect(conversation.mensagens).toHaveLength(2);
    expect(conversation.naoLidas).toBe(2);
    expect(conversation.ultima?.texto).toMatch(/vistoria no sábado/);
  });

  it("junta as mensagens enviadas em ordem e zera as não lidas depois de ler", () => {
    const stored = {
      "op-1": {
        enviadas: [{ id: "x", autor: "voce" as const, texto: "Combinado!", enviadaEm: "2026-12-17T09:00:00-03:00" }],
        lida: true,
      },
    };
    const [conversation] = getConversations([polo], mockConversations, stored);
    expect(conversation.mensagens.map((message) => message.autor)).toEqual(["outro", "outro", "voce"]);
    expect(conversation.naoLidas).toBe(0);
    expect(conversation.ultima?.texto).toBe("Combinado!");
  });

  it("ordena da conversa mais recente para a mais antiga; sem mensagens, por último", () => {
    const list = getConversations([onix, polo], mockConversations, {});
    expect(list.map((item) => item.opportunity.id)).toEqual(["op-1", "op-2"]);
    expect(list[1]).toMatchObject({ mensagens: [], naoLidas: 0, ultima: null });
    expect(countUnread(list)).toBe(2);
  });
});

describe("Datas das mensagens", () => {
  const now = new Date("2026-12-17T15:00:00-03:00");

  it("mostra a hora nas mensagens de hoje e o dia nas anteriores", () => {
    expect(formatMessageDate("2026-12-17T09:05:00-03:00", now)).toBe("09:05");
    expect(formatMessageDate("2026-12-16T18:42:00-03:00", now)).toBe("16/12");
    expect(formatMessageStamp("2026-12-17T09:05:00-03:00", now)).toBe("09:05");
    expect(formatMessageStamp("2026-12-16T18:42:00-03:00", now)).toBe("16/12 às 18:42");
  });

  it("não confunde o mesmo dia de outro ano com hoje", () => {
    expect(formatMessageDate("2025-12-17T09:05:00-03:00", now)).toBe("17/12");
  });
});

describe("Página Mensagens", () => {
  it("pede para publicar o anúncio antes", () => {
    render(<MensagensPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Mensagens" })).toBeInTheDocument();
    expect(screen.getByText("Publique seu anúncio para conversar")).toBeVisible();
  });

  it("sem matches, não há conversas", () => {
    seedListing();
    render(<MensagensPage />);
    expect(screen.getByText("Nenhuma conversa ainda")).toBeVisible();
    expect(screen.getByRole("link", { name: /Ver meus matches/ })).toHaveAttribute("href", "/matches");
  });

  it("lista as conversas dos matches com a última mensagem e as não lidas", () => {
    seedListing();
    seedDecisions({ "op-1": "interessado", "op-2": "interessado" }); // só o Polo é match
    render(<MensagensPage />);

    const items = within(screen.getByRole("navigation", { name: "Conversas" })).getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(within(items[0]).getByRole("link")).toHaveAttribute("href", "/mensagens/op-1");
    expect(items[0]).toHaveTextContent("Volkswagen Polo");
    expect(items[0]).toHaveTextContent(/vistoria no sábado/);
    expect(within(items[0]).getByLabelText("2 mensagens não lidas")).toBeVisible();
  });
});

describe("Conversa", () => {
  it("gera uma página por oportunidade e nenhuma outra", async () => {
    expect(generateStaticParams()).toEqual(mockOpportunities.map(({ id }) => ({ id })));
    expect(dynamicParams).toBe(false);
    await expect(renderChat("nao-existe")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("sem match, a conversa fica indisponível", async () => {
    seedListing();
    seedDecisions({ "op-2": "interessado" });
    await renderChat("op-2");
    expect(screen.getByRole("heading", { name: "Conversa indisponível" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Ver o veículo" })).toHaveAttribute("href", "/veiculos/op-2");
    expect(screen.queryByLabelText("Escreva uma mensagem")).not.toBeInTheDocument();
    // Abrir uma conversa que não existe não deixa nada salvo.
    expect(window.localStorage.getItem(MESSAGES_KEY)).toBeNull();
  });

  it("abre a conversa, marca como lida e envia mensagens", async () => {
    seedListing();
    seedDecisions({ "op-1": "interessado" });
    const user = userEvent.setup();
    await renderChat("op-1");

    expect(screen.getByRole("heading", { level: 1, name: /Volkswagen Polo/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver veículo" })).toHaveAttribute("href", "/veiculos/op-1");
    expect(screen.getByText(/nunca envie senhas, códigos ou dados de pagamento/)).toBeVisible();

    const log = screen.getByRole("log", { name: "Mensagens" });
    expect(within(log).getByText(/vistoria no sábado/)).toBeVisible();
    expect(storedMessages()["op-1"]).toEqual({ enviadas: [], lida: true });

    const send = screen.getByRole("button", { name: "Enviar mensagem" });
    expect(send).toBeDisabled();
    await user.type(screen.getByLabelText("Escreva uma mensagem"), "Pode ser às 10h?{Enter}");

    expect(within(log).getByText("Pode ser às 10h?")).toBeVisible();
    expect(within(log).getAllByText("Você disse:")).toHaveLength(1);
    expect(screen.getByLabelText("Escreva uma mensagem")).toHaveValue("");
    expect(storedMessages()["op-1"].enviadas[0].texto).toBe("Pode ser às 10h?");
  });

  it("mostra o convite para começar quando ainda não há mensagens", async () => {
    seedListing();
    seedDecisions({ "op-1": "interessado" });
    // O Polo tem mensagens fictícias; sem elas, aparece o convite.
    const original = mockConversations["op-1"];
    delete mockConversations["op-1"];
    try {
      await renderChat("op-1");
      expect(screen.getByText(/É um match! Diga olá/)).toBeVisible();
    } finally {
      mockConversations["op-1"] = original;
    }
  });
});

describe("Integração", () => {
  it("o painel conta as mensagens não lidas e zera depois de abrir a conversa", async () => {
    seedListing();
    seedDecisions({ "op-1": "interessado" });

    const { unmount } = render(<InicioPage />);
    expect(screen.getByRole("link", { name: "Mensagens não lidas: 2" })).toBeVisible();
    unmount();

    const chat = await renderChat("op-1");
    chat.unmount();

    render(<InicioPage />);
    expect(screen.getByRole("link", { name: "Mensagens não lidas: 0" })).toBeVisible();
  });

  it("excluir o anúncio apaga também os matches e as mensagens", async () => {
    seedListing();
    seedDecisions({ "op-1": "interessado" });
    sendMessage("op-1", "Oi");
    const user = userEvent.setup();
    render(<MeusVeiculosPage />);

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    expect(screen.getByRole("dialog")).toHaveTextContent(/seus matches e suas mensagens/);
    await user.click(screen.getByRole("button", { name: "Excluir anúncio" }));

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(INTERESTS_KEY)).toBeNull();
    expect(window.localStorage.getItem(MESSAGES_KEY)).toBeNull();
  });
});

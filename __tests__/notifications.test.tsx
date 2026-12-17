import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import MeusVeiculosPage from "@/app/(app)/meus-veiculos/page";
import NotificacoesPage from "@/app/(app)/notificacoes/page";
import { AppTopbar } from "@/components/app-shell/app-topbar";
import { INTERESTS_KEY, saveDecision, type Decisions } from "@/components/matches/matches-data";
import { markAsRead } from "@/components/messages/messages-data";
import {
  NOTIFICATIONS_KEY,
  countUnreadNotifications,
  formatBadgeCount,
  getReadNotifications,
  getUnreadNotificationCount,
  loadNotifications,
  markNotificationsAsRead,
} from "@/components/notifications/notifications-data";
import { initialData, type OnboardingData } from "@/components/onboarding/onboarding-data";
import { STORAGE_EVENT } from "@/lib/storage-events";

import { STORAGE_KEY, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/notificacoes/" }));

// Honda Civic com FIPE de R$ 98.000 e até R$ 30.000 de volta.
// Compatíveis: Polo (op-1, tem interesse em você), Onix (op-2, novo) e Corolla (op-5, novo).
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

const ids = () => loadNotifications().notifications.map((item) => item.id);
const group = (name: string) => screen.getByRole("region", { name });
const bell = () => screen.getByRole("link", { name: /^Notificações/ });

describe("loadNotifications", () => {
  it("sem anúncio publicado, não há notificações", () => {
    seedListing(false);
    expect(loadNotifications()).toMatchObject({ published: false, notifications: [] });
  });

  it("avisa sobre interesses recebidos e novas oportunidades, das mais recentes às mais antigas", () => {
    seedListing();
    const { notifications } = loadNotifications();
    expect(notifications.map((item) => item.id)).toEqual([
      "oportunidade:op-2",
      "interesse:op-1",
      "oportunidade:op-5",
    ]);
    expect(notifications[1]).toMatchObject({
      tipo: "interesse",
      titulo: "O dono de um Volkswagen Polo tem interesse no seu veículo",
      href: "/veiculos/op-1",
    });
    expect(notifications[0].descricao).toBe("89% compatível com o seu anúncio.");
  });

  it("depois do match, avisa sobre o match e as mensagens não lidas", () => {
    seedListing();
    seedDecisions({ "op-1": "interessado" });
    const { notifications } = loadNotifications();

    expect(notifications.map((item) => item.id)).toEqual([
      "match:op-1",
      "oportunidade:op-2",
      "mensagem:op-1-m2",
      "oportunidade:op-5",
    ]);
    expect(notifications[0]).toMatchObject({ titulo: "É um match com o Volkswagen Polo!", href: "/mensagens/op-1", data: null });
    expect(notifications[2]).toMatchObject({
      titulo: "2 mensagens novas sobre o Volkswagen Polo",
      descricao: "Podemos marcar uma vistoria no sábado de manhã?",
    });

    // Ler a conversa remove o aviso de mensagens.
    markAsRead("op-1");
    expect(ids()).not.toContain("mensagem:op-1-m2");
  });

  it("trocas respondidas deixam de aparecer como oportunidade ou interesse", () => {
    seedListing();
    seedDecisions({ "op-2": "recusado", "op-5": "interessado" });
    expect(ids()).toEqual(["interesse:op-1"]);
  });
});

describe("Notificações lidas", () => {
  it("guarda só os ids, sem repetir", () => {
    markNotificationsAsRead(["match:op-1", "interesse:op-1"]);
    markNotificationsAsRead(["match:op-1"]);
    expect(window.localStorage.getItem(NOTIFICATIONS_KEY)).toBe('["match:op-1","interesse:op-1"]');
  });

  it("limita a quantidade guardada", () => {
    markNotificationsAsRead(Array.from({ length: 250 }, (_, index) => `oportunidade:${index}`));
    const read = getReadNotifications();
    expect(read).toHaveLength(200);
    expect(read.at(-1)).toBe("oportunidade:249");
  });

  it("ignora dados inválidos", () => {
    window.localStorage.setItem(NOTIFICATIONS_KEY, '["ok", 1, null]');
    expect(getReadNotifications()).toEqual(["ok"]);
    window.localStorage.setItem(NOTIFICATIONS_KEY, "{quebrado");
    expect(getReadNotifications()).toEqual([]);
    expect(window.localStorage.getItem(NOTIFICATIONS_KEY)).toBeNull();
  });

  it("conta as não lidas", () => {
    seedListing();
    expect(getUnreadNotificationCount()).toBe(3);
    const { notifications } = loadNotifications();
    expect(countUnreadNotifications(notifications, ["interesse:op-1"])).toBe(2);
  });
});

describe("Página Notificações", () => {
  it("pede para publicar o anúncio antes", () => {
    render(<NotificacoesPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Notificações" })).toBeInTheDocument();
    expect(screen.getByText("Publique seu anúncio para receber notificações")).toBeVisible();
  });

  it("mostra estado vazio quando não há novidades", () => {
    seedListing();
    seedDecisions({ "op-1": "recusado", "op-2": "recusado", "op-5": "recusado" });
    render(<NotificacoesPage />);
    expect(screen.getByText("Nenhuma notificação por enquanto")).toBeVisible();
  });

  it("lista as novas com link e data, e marca como lida ao abrir", async () => {
    seedListing();
    const user = userEvent.setup();
    render(<NotificacoesPage />);

    const items = within(group("Novas")).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(within(items[1]).getByRole("link")).toHaveAttribute("href", "/veiculos/op-1");
    expect(items[1]).toHaveTextContent("16/12 às 18:30");
    expect(within(items[1]).getByLabelText("Não lida")).toBeInTheDocument();

    await user.click(within(items[1]).getByRole("link"));
    expect(getReadNotifications()).toEqual(["interesse:op-1"]);
    expect(within(group("Novas")).getAllByRole("listitem")).toHaveLength(2);
    expect(within(group("Anteriores")).getByText(/Volkswagen Polo tem interesse/)).toBeVisible();
  });

  it("marca todas como lidas", async () => {
    seedListing();
    const user = userEvent.setup();
    render(<NotificacoesPage />);

    await user.click(screen.getByRole("button", { name: "Marcar todas como lidas" }));
    expect(within(group("Novas")).getByText("Você está em dia com as novidades.")).toBeVisible();
    expect(within(group("Anteriores")).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: "Marcar todas como lidas" })).not.toBeInTheDocument();
  });
});

describe("Sino da barra superior", () => {
  it("mostra quantas notificações são novas e se atualiza quando os dados mudam", () => {
    seedListing();
    render(<AppTopbar />);
    expect(bell()).toHaveAccessibleName("Notificações: 3 novas");
    expect(bell()).toHaveTextContent("3");

    // Demonstrar interesse no Polo gera match e mensagens: 4 novidades.
    act(() => {
      saveDecision("op-1", "interessado");
    });
    expect(bell()).toHaveAccessibleName("Notificações: 4 novas");

    act(() => {
      markNotificationsAsRead(loadNotifications().notifications.map((item) => item.id));
    });
    expect(bell()).toHaveAccessibleName("Notificações");
    expect(bell()).not.toHaveTextContent(/\d/);
  });

  it("também se atualiza com mudanças feitas em outra aba", () => {
    render(<AppTopbar />);
    expect(bell()).toHaveAccessibleName("Notificações");

    act(() => {
      seedListing();
      window.dispatchEvent(new Event("storage"));
    });
    expect(bell()).toHaveAccessibleName("Notificações: 3 novas");
  });

  it("limita o número exibido a 9+", () => {
    expect(formatBadgeCount(1)).toBe("1");
    expect(formatBadgeCount(9)).toBe("9");
    expect(formatBadgeCount(10)).toBe("9+");
  });

  it("usa o evento próprio do app", () => {
    expect(STORAGE_EVENT).toBe("fipnafip:dados");
  });
});

describe("Excluir o anúncio", () => {
  it("apaga também as notificações lidas", async () => {
    seedListing();
    markNotificationsAsRead(["interesse:op-1"]);
    const user = userEvent.setup();
    render(<MeusVeiculosPage />);

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    await user.click(screen.getByRole("button", { name: "Excluir anúncio" }));
    expect(window.localStorage.getItem(NOTIFICATIONS_KEY)).toBeNull();
  });
});

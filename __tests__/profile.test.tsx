import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import PerfilPage from "@/app/(app)/perfil/page";
import { AppTopbar } from "@/components/app-shell/app-topbar";
import { INTERESTS_KEY } from "@/components/matches/matches-data";
import { loadNotifications } from "@/components/notifications/notifications-data";
import { initialData, type OnboardingData } from "@/components/onboarding/onboarding-data";
import {
  PREFERENCES_KEY,
  clearAllAppData,
  defaultPreferences,
  getStoredAppKeys,
  getStoredPreferences,
  saveNotificationPreference,
} from "@/components/profile/preferences-data";

import { STORAGE_KEY, validData } from "./onboarding-helpers";

vi.mock("next/navigation", () => ({ usePathname: () => "/perfil/" }));

// Compatíveis: Polo (op-1, tem interesse em você), Onix (op-2) e Corolla (op-5).
const owner: OnboardingData = {
  ...initialData,
  ...validData,
  diferencaPagar: "3000000",
  diferencaReceber: "3000000",
};

function seedListing() {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ currentStep: 7, published: true, paused: false, data: owner })
  );
}

const types = () => loadNotifications().notifications.map((item) => item.tipo);

describe("Preferências de notificação", () => {
  it("começa com tudo ligado e salva cada escolha", () => {
    expect(getStoredPreferences()).toEqual(defaultPreferences);
    expect(saveNotificationPreference("oportunidade", false)).toEqual({
      ...defaultPreferences,
      oportunidade: false,
    });
    expect(JSON.parse(window.localStorage.getItem(PREFERENCES_KEY)!)).toEqual({
      notificacoes: { ...defaultPreferences, oportunidade: false },
    });
  });

  it("ignora valores inválidos e dados corrompidos", () => {
    window.localStorage.setItem(
      PREFERENCES_KEY,
      JSON.stringify({ notificacoes: { match: false, mensagem: "não", outro: false } })
    );
    expect(getStoredPreferences()).toEqual({ ...defaultPreferences, match: false });

    window.localStorage.setItem(PREFERENCES_KEY, "{quebrado");
    expect(getStoredPreferences()).toEqual(defaultPreferences);
    expect(window.localStorage.getItem(PREFERENCES_KEY)).toBeNull();
  });

  it("tipos desligados não aparecem nas notificações", () => {
    seedListing();
    expect(types()).toEqual(["oportunidade", "interesse", "oportunidade"]);

    saveNotificationPreference("oportunidade", false);
    expect(types()).toEqual(["interesse"]);
  });
});

describe("Dados neste dispositivo", () => {
  it("lista e apaga só as chaves do app", () => {
    seedListing();
    window.localStorage.setItem(INTERESTS_KEY, "{}");
    window.localStorage.setItem("outro-site", "manter");

    expect(getStoredAppKeys().sort()).toEqual([INTERESTS_KEY, STORAGE_KEY].sort());
    clearAllAppData();
    expect(getStoredAppKeys()).toEqual([]);
    expect(window.localStorage.getItem("outro-site")).toBe("manter");
  });
});

describe("Página Meu perfil", () => {
  it("explica que os dados pessoais ainda não ficam salvos", () => {
    render(<PerfilPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Meu perfil" })).toBeInTheDocument();
    const account = within(screen.getByRole("region", { name: "Sua conta" }));
    expect(account.getByText(/nome, e-mail, telefone e senha ainda não ficam salvos/)).toBeVisible();
    expect(account.getAllByText("Em breve")).toHaveLength(2);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("liga e desliga tipos de notificação, atualizando o sino", async () => {
    seedListing();
    const user = userEvent.setup();
    render(
      <>
        <AppTopbar />
        <PerfilPage />
      </>
    );

    const bell = () => screen.getByRole("link", { name: /^Notificações/ });
    expect(bell()).toHaveAccessibleName("Notificações: 3 novas");

    const opportunities = screen.getByRole("checkbox", { name: "Novas oportunidades" });
    expect(opportunities).toBeChecked();
    await user.click(opportunities);

    expect(screen.getByRole("checkbox", { name: "Novas oportunidades" })).not.toBeChecked();
    expect(getStoredPreferences().oportunidade).toBe(false);
    expect(bell()).toHaveAccessibleName("Notificações: 1 nova");
  });

  it("mostra o que está salvo e apaga tudo só depois de confirmar", async () => {
    seedListing();
    saveNotificationPreference("match", false);
    const user = userEvent.setup();
    render(<PerfilPage />);

    const saved = within(screen.getByRole("list", { name: "Dados salvos" }));
    expect(saved.getByText("Seu anúncio (só texto, sem fotos)")).toBeVisible();
    expect(saved.getByText("Suas preferências de notificação")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Apagar dados deste dispositivo" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));
    expect(getStoredAppKeys()).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Apagar dados deste dispositivo" }));
    await user.click(screen.getByRole("button", { name: "Apagar tudo" }));
    expect(getStoredAppKeys()).toEqual([]);
    expect(screen.getByText("Nenhum dado salvo neste dispositivo.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Apagar dados deste dispositivo" })).not.toBeInTheDocument();
    // As preferências voltam ao padrão.
    expect(screen.getByRole("checkbox", { name: "Novos matches" })).toBeChecked();
  });

  it("atualiza a lista quando outra aba muda os dados", () => {
    render(<PerfilPage />);
    expect(screen.getByText("Nenhum dado salvo neste dispositivo.")).toBeVisible();

    act(() => {
      seedListing();
      window.dispatchEvent(new Event("storage"));
    });
    expect(screen.getByText("Seu anúncio (só texto, sem fotos)")).toBeVisible();
  });

  it("tem atalhos e permite sair", () => {
    render(<PerfilPage />);
    const shortcuts = within(screen.getByRole("navigation", { name: "Atalhos" }));
    expect(shortcuts.getByRole("link", { name: "Meus veículos" })).toHaveAttribute("href", "/meus-veiculos");
    expect(shortcuts.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute("href", "/privacidade");
    expect(shortcuts.getByRole("link", { name: "Termos de uso" })).toHaveAttribute("href", "/termos");
    expect(shortcuts.getByRole("link", { name: "Ajuda" })).toHaveAttribute("href", "/ajuda");
    expect(screen.getByRole("link", { name: "Sair" })).toHaveAttribute("href", "/");
  });
});

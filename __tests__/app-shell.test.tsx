import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AppLayout from "@/app/(app)/layout";
import ExplorarPage from "@/app/(app)/explorar/page";
import InicioPage from "@/app/(app)/inicio/page";
import MatchesPage from "@/app/(app)/matches/page";
import MensagensPage from "@/app/(app)/mensagens/page";
import MeusVeiculosPage from "@/app/(app)/meus-veiculos/page";
import NotificacoesPage from "@/app/(app)/notificacoes/page";
import PerfilPage from "@/app/(app)/perfil/page";
import { getPageTitle } from "@/components/app-shell/app-topbar";
import { appNavigation, isNavItemActive } from "@/components/app-shell/navigation";

const navigation = vi.hoisted(() => ({ pathname: "/inicio/" as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

function renderLayout(children: React.ReactNode = <p>Conteúdo</p>) {
  return render(<AppLayout params={Promise.resolve({})}>{children}</AppLayout>);
}

describe("isNavItemActive", () => {
  it.each([
    ["/inicio", "/inicio", true],
    ["/inicio/", "/inicio", true],
    ["/matches/123/", "/matches", true],
    ["/matchesx", "/matches", false],
    ["/explorar", "/inicio", false],
    ["/", "/inicio", false],
    [null, "/inicio", false],
  ])("%s em %s → %s", (pathname, href, expected) => {
    expect(isNavItemActive(pathname, href)).toBe(expected);
  });
});

describe("getPageTitle", () => {
  it.each([
    ["/meus-veiculos/", "Meus veículos"],
    ["/notificacoes/", "Notificações"],
    ["/perfil", "Meu perfil"],
    ["/desconhecida", ""],
  ])("%s → %s", (pathname, title) => {
    expect(getPageTitle(pathname)).toBe(title);
  });
});

describe("Layout interno", () => {
  beforeEach(() => {
    navigation.pathname = "/inicio/";
  });

  it("mostra o conteúdo da página", () => {
    renderLayout();
    expect(screen.getByRole("main")).toHaveTextContent("Conteúdo");
  });

  it.each([
    ["Menu principal"],
    ["Menu inferior"],
  ])("lista todas as seções no %s", (menu) => {
    renderLayout();
    const nav = within(screen.getByRole("navigation", { name: menu }));
    for (const item of appNavigation) {
      expect(nav.getByRole("link", { name: item.label })).toHaveAttribute("href", item.href);
    }
  });

  it("marca apenas a seção atual como ativa, inclusive em sub-rotas", () => {
    navigation.pathname = "/matches/42/";
    renderLayout();
    for (const menu of ["Menu principal", "Menu inferior"]) {
      const nav = within(screen.getByRole("navigation", { name: menu }));
      expect(nav.getByRole("link", { name: "Matches" })).toHaveAttribute("aria-current", "page");
      expect(nav.getByRole("link", { name: "Início" })).not.toHaveAttribute("aria-current");
    }
    expect(screen.getByText("Matches", { selector: "header p" })).toBeInTheDocument();
  });

  it("oferece atalhos para notificações, perfil e saída", () => {
    navigation.pathname = "/perfil/";
    renderLayout();
    expect(screen.getByRole("link", { name: "Notificações" })).toHaveAttribute("href", "/notificacoes");
    expect(screen.getByRole("link", { name: "Meu perfil" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Sair" })).toHaveAttribute("href", "/");
  });

  it("leva o logo para o início da área interna", () => {
    renderLayout();
    for (const logo of screen.getAllByRole("link", { name: "Ir para a página inicial" })) {
      expect(logo).toHaveAttribute("href", "/inicio");
    }
  });

  it("lembra que placa e endereço não são exibidos", () => {
    renderLayout();
    expect(screen.getByText(/placa e seu endereço exato nunca são exibidos/)).toBeInTheDocument();
  });
});

describe("Páginas internas provisórias", () => {
  it.each([
    ["Início", InicioPage],
    ["Explorar", ExplorarPage],
    ["Matches", MatchesPage],
    ["Mensagens", MensagensPage],
    ["Meus veículos", MeusVeiculosPage],
    ["Notificações", NotificacoesPage],
    ["Meu perfil", PerfilPage],
  ])("mostra %s como em breve", (title, Page) => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText("Em breve")).toBeVisible();
  });

  it("permite sair pelo perfil", () => {
    render(<PerfilPage />);
    expect(screen.getByRole("link", { name: "Sair" })).toHaveAttribute("href", "/");
  });
});

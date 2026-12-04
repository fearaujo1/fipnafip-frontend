import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import OnboardingLayout from "@/app/(onboarding)/layout";
import PublicLayout from "@/app/(public)/layout";
import AjudaPage from "@/app/(public)/ajuda/page";
import HomePage from "@/app/(public)/page";
import PrivacidadePage from "@/app/(public)/privacidade/page";
import TermosPage from "@/app/(public)/termos/page";
import RootLayout, { metadata } from "@/app/layout";
import { Logo } from "@/components/layout/logo";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "geist" }),
  Geist_Mono: () => ({ variable: "geist-mono" }),
}));

describe("Configuração do site", () => {
  it("usa português e o nome do produto", () => {
    const html = RootLayout({ children: null, params: Promise.resolve({}) });
    expect(html.props.lang).toBe("pt-BR");
    expect(metadata.title).toContain("FIPnaFIP");
  });
});

describe("Páginas de informação", () => {
  it.each([
    ["Termos de Uso", TermosPage, /em elaboração/],
    ["Política de Privacidade", PrivacidadePage, /em elaboração/],
    ["Ajuda", AjudaPage, /apenas uma referência/],
  ])("mostra %s", (title, Page, text) => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeVisible();
    expect(screen.getByText(text)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Voltar para a página inicial" })
    ).toHaveAttribute("href", "/");
  });
});

describe("Página inicial", () => {
  it.each([
    /Encontre quem tem o carro que você quer/,
    "Da garagem ao match em quatro etapas",
    "Mais do que uma lista de anúncios",
    "Segurança em todas as etapas da negociação",
    "Sua loja também pode fazer parte",
  ])("mostra o título %s", (name) => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name })).toBeInTheDocument();
  });

  it.each(["Cadastrar meu veículo", "Cadastrar minha loja"])(
    "o botão %s leva ao cadastro",
    (name) => {
      render(<HomePage />);
      expect(screen.getByRole("link", { name })).toHaveAttribute(
        "href",
        "/cadastro"
      );
    }
  );

  it("possui uma seção para cada link do menu", () => {
    const { container } = render(
      <PublicLayout>
        <HomePage />
      </PublicLayout>
    );
    const menu = screen.getByRole("navigation", {
      name: "Navegação principal",
    });
    const links = within(menu).getAllByRole("link");
    expect(links).toHaveLength(4);
    for (const link of links) {
      const id = link.getAttribute("href")!.replace("/#", "");
      expect(container.querySelector(`[id="${id}"]`)).not.toBeNull();
    }
  });
});

describe("Cabeçalho", () => {
  it("abre o menu mobile e fecha ao escolher um link", async () => {
    const user = userEvent.setup();
    render(<PublicHeader />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = screen.getByRole("dialog");
    expect(
      within(menu).getByRole("link", { name: "Criar conta" })
    ).toHaveAttribute("href", "/cadastro");

    await user.click(within(menu).getByRole("link", { name: "Diferenciais" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("Rodapé", () => {
  it("mostra o ano atual e o aviso sobre a FIPE", () => {
    render(<PublicFooter />);
    expect(
      screen.getByText(new RegExp(`© ${new Date().getFullYear()} FIPnaFIP`))
    ).toHaveTextContent("não possui vínculo oficial");
  });
});

describe("Logo", () => {
  it("leva à página inicial", () => {
    render(<Logo />);
    expect(
      screen.getByRole("link", { name: "Ir para a página inicial" })
    ).toHaveAttribute("href", "/");
  });

  it("oculta o nome na versão compacta", () => {
    render(<Logo compact />);
    expect(screen.queryByText("naFIP")).not.toBeInTheDocument();
  });
});

describe("Layout do onboarding", () => {
  it("permite sair e mostra o conteúdo", () => {
    render(<OnboardingLayout>Conteúdo</OnboardingLayout>);
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Sair e continuar depois" })
    ).toHaveAttribute("href", "/");
  });
});

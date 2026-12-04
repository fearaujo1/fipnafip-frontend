import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AuthLayout from "@/app/(auth)/layout";
import CadastroPage from "@/app/(auth)/cadastro/page";
import LoginPage from "@/app/(auth)/login/page";
import RecuperarSenhaPage from "@/app/(auth)/recuperar-senha/page";
import { PasswordInput } from "@/components/auth/password-input";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(() => {
  push.mockClear();
});

describe("PasswordInput", () => {
  it("mostra e oculta a senha sem perder o texto", async () => {
    const user = userEvent.setup();
    render(<PasswordInput aria-label="Senha" />);
    const input = screen.getByLabelText("Senha");

    await user.type(input, "segredo");
    expect(input).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveValue("segredo");

    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(input).toHaveAttribute("type", "password");
  });
});

describe("Login", () => {
  it("exige e-mail e senha", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText("E-mail")).toBeRequired();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Senha")).toBeRequired();
  });

  it.each([
    ["Esqueci minha senha", "/recuperar-senha"],
    ["Criar conta", "/cadastro"],
    ["Voltar para a página inicial", "/"],
  ])("o link %s aponta para %s", (name, href) => {
    render(<LoginPage />);
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
  });

  it("permite marcar a opção de manter conectado", async () => {
    const user = userEvent.setup();
    render(<LoginPage />);
    const checkbox = screen.getByRole("checkbox", {
      name: "Manter minha conta conectada",
    });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });
});

describe("Cadastro", () => {
  async function fillForm(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText("Nome completo"), "Maria Teste");
    await user.type(screen.getByLabelText("E-mail"), "maria@example.com");
    await user.type(screen.getByLabelText("Telefone"), "43999999999");
    await user.type(screen.getByLabelText("Cidade"), "Londrina");
    await user.type(screen.getByLabelText("Estado"), "Paraná");
    await user.type(screen.getByLabelText("Senha"), "senha-123");
    await user.type(screen.getByLabelText("Confirmar senha"), "senha-123");
    await user.click(screen.getByRole("checkbox"));
  }

  it.each([
    "Nome completo",
    "E-mail",
    "Telefone",
    "Cidade",
    "Estado",
    "Senha",
    "Confirmar senha",
  ])("exige o campo %s", (label) => {
    render(<CadastroPage />);
    expect(screen.getByLabelText(label)).toBeRequired();
  });

  it("exige senha com no mínimo 8 caracteres", () => {
    render(<CadastroPage />);
    expect(screen.getByLabelText("Senha")).toHaveAttribute("minlength", "8");
  });

  it("abre o onboarding quando o formulário está completo", async () => {
    const user = userEvent.setup();
    render(<CadastroPage />);
    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Criar minha conta" }));
    expect(push).toHaveBeenCalledExactlyOnceWith("/onboarding");
  });

  it("recusa senhas diferentes e limpa o erro ao corrigir", async () => {
    const user = userEvent.setup();
    render(<CadastroPage />);
    await fillForm(user);
    const confirm = screen.getByLabelText("Confirmar senha");
    await user.type(confirm, "x");
    await user.click(screen.getByRole("button", { name: "Criar minha conta" }));
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "As senhas não são iguais."
    );
    expect(confirm).toHaveFocus();

    await user.type(confirm, "{Backspace}");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Criar minha conta" }));
    expect(push).toHaveBeenCalledExactlyOnceWith("/onboarding");
  });

  it("não abre o onboarding com o formulário vazio", async () => {
    const user = userEvent.setup();
    render(<CadastroPage />);
    await user.click(screen.getByRole("button", { name: "Criar minha conta" }));
    expect(push).not.toHaveBeenCalled();
  });

  it.each([
    ["Termos de Uso", "/termos"],
    ["Política de Privacidade", "/privacidade"],
    ["Entrar", "/login"],
  ])("o link %s aponta para %s", (name, href) => {
    render(<CadastroPage />);
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
  });
});

describe("Recuperar senha", () => {
  it("exige o e-mail e permite voltar ao login", () => {
    render(<RecuperarSenhaPage />);
    expect(screen.getByLabelText("E-mail")).toBeRequired();
    expect(
      screen.getByRole("link", { name: "Voltar para o login" })
    ).toHaveAttribute("href", "/login");
  });
});

describe("Layout de autenticação", () => {
  it("mostra os benefícios e o conteúdo da página", () => {
    render(<AuthLayout>Conteúdo</AuthLayout>);
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
    expect(
      screen.getByText("Oportunidades próximas de você")
    ).toBeInTheDocument();
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

describe("Componentes compartilhados", () => {
  it("cn mantém a última classe em conflito", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("Button aplica a variante e não clica quando desabilitado", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="ghost" onClick={onClick}>
        Ok
      </Button>
    );
    const button = screen.getByRole("button", { name: "Ok" });
    expect(button).toHaveAttribute("data-variant", "ghost");
    await user.click(button);
    rerender(
      <Button variant="ghost" disabled onClick={onClick}>
        Ok
      </Button>
    );
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Button com asChild vira um link", () => {
    render(
      <Button asChild>
        <a href="/login">Entrar</a>
      </Button>
    );
    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute(
      "data-slot",
      "button"
    );
  });

  it("Badge aplica a variante", () => {
    render(<Badge variant="secondary">Novo</Badge>);
    expect(screen.getByText("Novo")).toHaveAttribute(
      "data-variant",
      "secondary"
    );
  });

  it("Checkbox alterna entre marcado e desmarcado", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Aceito" />);
    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("Input repassa o tipo e o valor digitado", async () => {
    const user = userEvent.setup();
    render(<Input type="email" aria-label="E-mail" />);
    await user.type(screen.getByLabelText("E-mail"), "a@b.com");
    expect(screen.getByLabelText("E-mail")).toHaveValue("a@b.com");
  });

  it("Progress posiciona a barra conforme o valor", () => {
    render(<Progress value={40} />);
    const indicator = screen.getByRole("progressbar").firstElementChild;
    expect(indicator).toHaveStyle({ transform: "translateX(-60%)" });
  });
});

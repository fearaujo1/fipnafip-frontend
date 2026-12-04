"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CadastroPage() {

  const router = useRouter();
  const [passwordError, setPasswordError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    if (formData.get("password") !== formData.get("confirmPassword")) {
      setPasswordError("As senhas não são iguais.");
      form.querySelector<HTMLInputElement>("#confirmPassword")?.focus();
      return;
    }

    // Futuramente o cadastro será enviado para o backend.
    router.push("/onboarding");
  }

  return (
    <div className="w-full max-w-xl">
      <div className="mb-6">
        <p className="text-sm font-semibold text-primary">
          Comece gratuitamente
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Crie sua conta
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Primeiro criaremos seu perfil. O veículo será cadastrado na
          próxima etapa.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardContent className="grid gap-5 pt-6 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name">Nome completo</Label>
              <Input
                id="name"
                name="name"
                placeholder="Seu nome completo"
                autoComplete="name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="voce@email.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="(43) 99999-9999"
                autoComplete="tel"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Cidade</Label>
              <Input
                id="city"
                name="city"
                placeholder="Londrina"
                autoComplete="address-level2"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="state">Estado</Label>
              <Input
                id="state"
                name="state"
                placeholder="Paraná"
                autoComplete="address-level1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <PasswordInput
                id="password"
                name="password"
                placeholder="Mínimo de 8 caracteres"
                onChange={() => setPasswordError("")}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                Confirmar senha
              </Label>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Repita sua senha"
                autoComplete="new-password"
                minLength={8}
                onChange={() => setPasswordError("")}
                aria-invalid={Boolean(passwordError)}
                aria-describedby={passwordError ? "password-error" : undefined}
                required
              />

              {passwordError && (
                <p
                  id="password-error"
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {passwordError}
                </p>
              )}
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3 sm:col-span-2">
                <Checkbox
                    id="terms"
                    required
                    className="mt-0.5 shrink-0"
                />

                <label
                    htmlFor="terms"
                    className="min-w-0 cursor-pointer text-sm leading-6 text-muted-foreground"
                >
                    Concordo com os{" "}
                    <Link
                    href="/termos"
                    className="font-medium text-primary hover:underline"
                    >
                    Termos de Uso
                    </Link>{" "}
                    e com a{" "}
                    <Link
                    href="/privacidade"
                    className="font-medium text-primary hover:underline"
                    >
                    Política de Privacidade
                    </Link>
                    .
                </label>
            </div>

            <Button
              type="submit"
              className="sm:col-span-2"
            >
              Criar minha conta
              <ArrowRight />
            </Button>
          </CardContent>

          <CardFooter className="justify-center border-t py-4">
            <p className="text-sm text-muted-foreground">
              Já possui uma conta?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Entrar
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>

      <Link
        href="/"
        className="mt-5 block text-center text-sm text-muted-foreground hover:text-primary"
      >
        Voltar para a página inicial
      </Link>
    </div>
  );
}
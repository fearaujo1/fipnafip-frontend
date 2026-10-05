"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-6">
        <p className="text-sm font-semibold text-primary">
          Bem-vindo de volta
        </p>

        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Entre na sua conta
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Acesse seus veículos, matches e negociações.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader className="sr-only">
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Informe suas credenciais
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 pt-6">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="voce@email.com"
                  autoComplete="email"
                  className="pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="password">Senha</Label>

                <Link
                  href="/recuperar-senha"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Esqueci minha senha
                </Link>
              </div>

              <PasswordInput
                id="password"
                name="password"
                placeholder="Digite sua senha"
                autoComplete="current-password"
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="remember" />

              <Label
                htmlFor="remember"
                className="text-sm font-normal text-muted-foreground"
              >
                Manter minha conta conectada
              </Label>
            </div>

            <Button type="submit" className="w-full">
              Entrar
              <ArrowRight />
            </Button>
          </CardContent>

          <CardFooter className="justify-center border-t py-4">
            <p className="text-sm text-muted-foreground">
              Ainda não possui uma conta?{" "}
              <Link
                href="/cadastro"
                className="font-semibold text-primary hover:underline"
              >
                Criar conta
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
"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RecuperarSenhaPage() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <div className="w-full max-w-md">
      <Card>
        <CardHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
            <Mail className="size-5" />
          </span>

          <CardTitle>Recuperar senha</CardTitle>

          <CardDescription>
            Informe seu e-mail e enviaremos as instruções para criar
            uma nova senha.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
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

            <Button type="submit" className="w-full">
              Enviar instruções
            </Button>
          </form>

          <Button
            variant="ghost"
            className="mt-3 w-full"
            asChild
          >
            <Link href="/login">
              <ArrowLeft />
              Voltar para o login
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
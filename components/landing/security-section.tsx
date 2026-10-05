import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  EyeOff,
  FileSearch,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const securityItems = [
  {
    icon: BadgeCheck,
    text: "Verificação de identidade e contato",
  },
  {
    icon: EyeOff,
    text: "Localização e dados pessoais protegidos",
  },
  {
    icon: FileSearch,
    text: "Integração futura com histórico e vistoria",
  },
  {
    icon: ShieldCheck,
    text: "Denúncia, bloqueio e análise de anúncios",
  },
];

export function SecuritySection() {
  return (
    <>
      <section
        id="seguranca"
        className="scroll-mt-20 border-y border-border bg-card px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="text-sm font-semibold text-primary">
              Segurança
            </span>

            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Segurança em todas as etapas da negociação
            </h2>

            <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
              O FIPnaFIP protege informações sensíveis e orienta os
              usuários durante a avaliação e a negociação dos veículos.
            </p>

            <div className="mt-7 grid gap-3">
              {securityItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.text}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success">
                      <Icon className="size-4" />
                    </span>

                    <span className="font-medium">{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6">
            <ShieldCheck className="size-10 text-primary" />

            <h3 className="mt-5 text-xl font-semibold">
              Antes de concluir uma troca
            </h3>

            <div className="mt-5 space-y-4">
              {[
                "Faça uma vistoria cautelar nos dois veículos.",
                "Consulte débitos, restrições e documentação.",
                "Realize o encontro em local seguro.",
                "Formalize valores e condições por escrito.",
              ].map((item) => (
                <div key={item} className="flex gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        id="para-lojas"
        className="scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-2xl bg-primary p-7 text-primary-foreground sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <Building2 className="size-9" />

            <h2 className="mt-4 text-2xl font-bold">
              Sua loja também pode fazer parte
            </h2>

            <p className="mt-3 text-sm leading-6 text-primary-foreground/80">
              Cadastre o estoque, receba oportunidades e encontre
              proprietários interessados nos veículos da sua loja.
            </p>
          </div>

          <Button
            variant="secondary"
            size="lg"
            className="shrink-0"
            asChild
          >
            <Link href="/cadastro">Cadastrar minha loja</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
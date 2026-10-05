import type { ReactNode } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  MapPin,
  Repeat2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Logo } from "@/components/layout/logo";

type AuthLayoutProps = {
  children: ReactNode;
};

const benefits = [
  {
    icon: Sparkles,
    text: "Matches baseados nos seus interesses",
  },
  {
    icon: MapPin,
    text: "Oportunidades próximas de você",
  },
  {
    icon: BadgeCheck,
    text: "Comparação entre os veículos",
  },
  {
    icon: ShieldCheck,
    text: "Negociação com mais segurança",
  },
];

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[0.85fr_1.15fr]">
      <aside className="relative hidden overflow-hidden bg-primary p-10 text-primary-foreground lg:flex lg:flex-col">
        <div className="absolute -left-28 -top-28 size-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -right-24 size-96 rounded-full bg-white/10" />

        <Link
          href="/"
          className="relative z-10 flex w-fit items-center gap-2"
        >
          <span className="flex size-10 items-center justify-center rounded-lg bg-white text-primary">
            <Repeat2 className="size-5" />
          </span>

          <span className="text-xl font-bold">FIPnaFIP</span>
        </Link>

        <div className="relative z-10 my-auto max-w-md">
          <p className="text-sm font-semibold text-primary-foreground/70">
            Troque de carro de um jeito diferente
          </p>

          <h1 className="mt-3 text-4xl font-bold leading-tight">
            Seu próximo carro pode estar mais perto do que você imagina.
          </h1>

          <p className="mt-4 leading-7 text-primary-foreground/75">
            Encontre proprietários que possuem o veículo que você quer
            e também tenham interesse no seu.
          </p>

          <div className="mt-8 grid gap-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.text}
                  className="flex items-center gap-3"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-white/10">
                    <Icon className="size-4" />
                  </span>

                  <span className="text-sm font-medium">
                    {benefit.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} FIPnaFIP
        </p>
      </aside>

      <main className="flex min-h-screen flex-col">
        <div className="flex h-16 items-center border-b px-5 lg:hidden">
          <Logo />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
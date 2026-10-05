import Link from "next/link";
import {
  ArrowRight,
  CarFront,
  Check,
  MapPin,
  Repeat2,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="absolute left-1/2 top-0 -z-10 size-[600px] -translate-x-1/2 rounded-full bg-primary/8 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <Badge className="mb-5 gap-1.5 bg-primary-light text-primary hover:bg-primary-light">
            <Sparkles className="size-3.5" />
            Uma nova forma de trocar de carro
          </Badge>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[56px]">
            Encontre quem tem o carro que você quer e procura{" "}
            <span className="text-primary">o carro que você tem.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            O FIPnaFIP encontra automaticamente oportunidades de troca
            com base no veículo, valor, preferências e localização dos
            proprietários.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/cadastro">
                Cadastrar meu veículo
                <ArrowRight />
              </Link>
            </Button>

            <Button variant="outline" size="lg" asChild>
              <Link href="/#como-funciona">Como funciona</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Check className="size-4 text-success" />
              Cadastro gratuito
            </span>

            <span className="flex items-center gap-2">
              <Check className="size-4 text-success" />
              Interesse mútuo
            </span>

            <span className="flex items-center gap-2">
              <Check className="size-4 text-success" />
              Localização protegida
            </span>
          </div>
        </div>

        <MatchPreview />
      </div>
    </section>
  );
}

function MatchPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="absolute -inset-5 -z-10 rounded-[32px] bg-primary/10 blur-2xl" />

      <div className="rounded-2xl border border-border bg-card p-4 shadow-xl shadow-primary/10 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Oportunidade encontrada</p>
            <p className="text-xs text-muted-foreground">
              Interesse recíproco
            </p>
          </div>

          <Badge className="bg-success/10 text-success hover:bg-success/10">
            92% compatível
          </Badge>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <VehiclePreview
            label="Seu veículo"
            name="Honda Civic"
            detail="2018 • 78.000 km"
            value="R$ 100.000"
          />

          <div className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <Repeat2 className="size-5" />
          </div>

          <VehiclePreview
            label="Oportunidade"
            name="Volkswagen Jetta"
            detail="2019 • 65.000 km"
            value="R$ 107.500"
          />
        </div>

        <div className="mt-4 grid gap-3 rounded-xl bg-primary-light/60 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">
              Diferença estimada
            </p>
            <p className="mt-1 text-sm font-semibold text-primary">
              R$ 7.500
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Distância</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
              <MapPin className="size-3.5 text-primary" />
              18 km
            </p>
          </div>
        </div>

        <Button className="mt-4 w-full">
          Tenho interesse
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

type VehiclePreviewProps = {
  label: string;
  name: string;
  detail: string;
  value: string;
};

function VehiclePreview({
  label,
  name,
  detail,
  value,
}: VehiclePreviewProps) {
  return (
    <div className="min-w-0">
      <div className="mb-3 flex aspect-[4/3] items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-primary-light">
        <CarFront className="size-12 text-primary/70" />
      </div>

      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-semibold">{name}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>
      <p className="mt-2 text-sm font-bold">{value}</p>
    </div>
  );
}
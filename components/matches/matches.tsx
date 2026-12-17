"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Car, Compass, EyeOff, HeartHandshake } from "lucide-react";

import { DifferenceBadge } from "@/components/dashboard/dashboard";
import type { CompatibleOpportunity } from "@/components/dashboard/dashboard-data";
import { InterestActions } from "@/components/matches/interest-actions";
import {
  getMatchGroups,
  getStoredDecisions,
  saveDecision,
  type Decision,
  type Decisions,
  type MatchGroups,
} from "@/components/matches/matches-data";
import {
  formatCurrency,
  formatKm,
  getStoredOnboarding,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockOpportunities } from "@/lib/mock/opportunities";

function subscribeToClient() {
  return () => {};
}

export function Matches() {
  // O anúncio e as decisões ficam no localStorage.
  const isClient = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );

  return (
    <div className="mx-auto grid max-w-4xl gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:sr-only">Matches</h1>
        <p className="mt-1 text-sm text-muted-foreground lg:mt-0">
          Quando você e outra pessoa demonstram interesse, é um match e a conversa é liberada.
        </p>
      </header>

      {isClient ? (
        <MatchesContent />
      ) : (
        <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />
      )}
    </div>
  );
}

type SectionConfig = {
  key: keyof MatchGroups;
  title: string;
  empty?: string;
};

const sections: SectionConfig[] = [
  {
    key: "matches",
    title: "Matches",
    empty: "Nenhum match ainda. Demonstre interesse nas trocas que combinam com você.",
  },
  {
    key: "recebidos",
    title: "Têm interesse em você",
    empty: "Ninguém novo por enquanto. Avisaremos quando alguém tiver interesse no seu veículo.",
  },
  { key: "enviados", title: "Aguardando resposta" },
  { key: "recusados", title: "Recusados" },
];

function MatchesContent() {
  const [stored] = useState<StoredOnboarding>(getStoredOnboarding);
  const [decisions, setDecisions] = useState<Decisions>(getStoredDecisions);

  if (!stored.published) return <PublishPrompt />;

  const groups = getMatchGroups(stored, mockOpportunities, decisions);

  function decide(id: string, decision: Decision | null) {
    setDecisions(saveDecision(id, decision));
  }

  return (
    <>
      {stored.paused && (
        <p className="flex items-start gap-2 rounded-lg bg-primary-light p-3 text-sm text-primary-hover">
          <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Seu anúncio está pausado: você não recebe novos interesses até reativá-lo em Meus
          veículos.
        </p>
      )}

      {sections.map(({ key, title, empty }) => {
        const items = groups[key];
        if (items.length === 0 && !empty) return null;

        return (
          <section key={key} aria-labelledby={`grupo-${key}`} className="grid gap-3">
            <h2 id={`grupo-${key}`} className="flex items-center gap-2 font-semibold">
              {title}
              <Badge variant={key === "matches" && items.length > 0 ? "default" : "outline"}>
                {items.length}
              </Badge>
            </h2>

            {items.length === 0 ? (
              <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                {empty}
              </p>
            ) : (
              <ul className="grid gap-3">
                {items.map((item) => (
                  <MatchCard
                    key={item.id}
                    item={item}
                    decision={decisions[item.id]}
                    onDecide={(decision) => decide(item.id, decision)}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}

      <Button variant="outline" className="w-fit" asChild>
        <Link href="/explorar">
          <Compass aria-hidden="true" />
          Encontrar mais veículos
        </Link>
      </Button>
    </>
  );
}

function PublishPrompt() {
  return (
    <section className="flex flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
        <HeartHandshake className="size-7" aria-hidden="true" />
      </span>
      <p className="text-base font-semibold">Publique seu anúncio para receber matches</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Com o veículo publicado, você pode demonstrar interesse nas trocas e ver quem tem
        interesse no seu.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/onboarding">
          Anunciar meu veículo
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

type MatchCardProps = {
  item: CompatibleOpportunity;
  decision: Decision | undefined;
  onDecide: (decision: Decision | null) => void;
};

function MatchCard({ item, decision, onDecide }: MatchCardProps) {
  const { vehicle } = item;

  return (
    <li className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-center">
      <Link
        href={`/veiculos/${item.id}`}
        className="flex min-w-0 gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Car className="size-6" aria-hidden="true" />
        </span>
        <span className="grid min-w-0 gap-1">
          <span className="font-medium break-words hover:underline">
            {vehicle.marca} {vehicle.modelo}{" "}
            <span className="font-normal text-muted-foreground">{vehicle.versao}</span>
          </span>
          <span className="text-xs text-muted-foreground">
            FIPE {formatCurrency(String(vehicle.valorFipe))} · {vehicle.ano} ·{" "}
            {formatKm(vehicle.quilometragem)} · {item.distanciaKm} km de você
          </span>
          <span className="flex flex-wrap gap-1.5">
            <DifferenceBadge diferenca={item.diferenca} />
            <span className="text-xs font-medium text-primary">{item.compatibilidade}% compatível</span>
          </span>
        </span>
      </Link>

      <InterestActions opportunity={item} decision={decision} onDecide={onDecide} />
    </li>
  );
}

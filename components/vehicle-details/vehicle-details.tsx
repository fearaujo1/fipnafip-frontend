"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  CircleCheck,
  CircleX,
  HeartHandshake,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { DifferenceBadge, statusLabels } from "@/components/dashboard/dashboard";
import {
  conditions,
  formatCurrency,
  formatKm,
  fuels,
  getLabel,
  getStoredOnboarding,
  transmissions,
} from "@/components/onboarding/onboarding-data";
import { InterestActions } from "@/components/matches/interest-actions";
import { getStoredDecisions, saveDecision } from "@/components/matches/matches-data";
import { getCompatibility } from "@/components/vehicle-details/vehicle-details-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { MockOpportunity } from "@/lib/mock/opportunities";

function subscribeToClient() {
  return () => {};
}

export function VehicleDetails({ opportunity }: { opportunity: MockOpportunity }) {
  const { vehicle } = opportunity;
  const status = statusLabels[opportunity.status];

  const specs = [
    { label: "Ano", value: vehicle.ano },
    { label: "Quilometragem", value: formatKm(vehicle.quilometragem) },
    { label: "Câmbio", value: getLabel(transmissions, vehicle.cambio) },
    { label: "Combustível", value: getLabel(fuels, vehicle.combustivel) },
    { label: "Cor", value: vehicle.cor },
    { label: "Conservação", value: getLabel(conditions, vehicle.conservacao) },
  ];

  return (
    <article className="mx-auto grid max-w-5xl gap-6">
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link
          href="/inicio"
          onClick={(event) => {
            // Volta para onde a pessoa estava (painel, Explorar ou Matches).
            if (window.history.length > 1) {
              event.preventDefault();
              window.history.back();
            }
          }}
        >
          <ArrowLeft aria-hidden="true" />
          Voltar
        </Link>
      </Button>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="grid min-w-0 gap-6">
          <div className="flex aspect-2/1 flex-col items-center justify-center gap-1 rounded-xl bg-muted text-muted-foreground">
            <Car className="size-10" aria-hidden="true" />
            <span className="text-xs">Fotos em breve</span>
          </div>

          <header className="grid gap-2">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="outline">Demonstração</Badge>
              {status && (
                <Badge variant={opportunity.status === "novo" ? "default" : "outline"}>
                  {status}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight break-words">
              {vehicle.marca} {vehicle.modelo}{" "}
              <span className="font-normal text-muted-foreground">{vehicle.versao}</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              {vehicle.ano} · {formatKm(vehicle.quilometragem)}
            </p>
            {/* Só cidade e distância aproximada: nunca o endereço exato. */}
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {vehicle.cidade} - {vehicle.estado} · cerca de {opportunity.distanciaKm} km de você
            </p>
          </header>

          <section aria-labelledby="ficha" className="rounded-xl border bg-card p-4">
            <h2 id="ficha" className="font-semibold">
              Ficha do veículo
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {specs.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-medium">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="descricao" className="rounded-xl border bg-card p-4">
            <h2 id="descricao" className="font-semibold">
              Descrição
            </h2>
            <p className="mt-2 text-sm whitespace-pre-line">{vehicle.descricao}</p>
          </section>
        </div>

        <aside className="grid min-w-0 gap-4 lg:sticky lg:top-24">
          <section aria-labelledby="valores" className="rounded-xl border bg-card p-4">
            <h2 id="valores" className="text-xs font-medium text-muted-foreground">
              Referência FIPE
            </h2>
            <p className="text-2xl font-bold tabular-nums">
              {formatCurrency(String(vehicle.valorFipe))}
            </p>
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-primary-light p-3 text-xs text-primary-hover">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              A tabela FIPE é apenas uma referência. O valor final da troca é combinado entre
              vocês.
            </p>
          </section>

          <CompatibilitySection opportunity={opportunity} />

          <InterestSection opportunity={opportunity} />

          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            A placa e o endereço exato dos veículos nunca são exibidos.
          </p>
        </aside>
      </div>
    </article>
  );
}

function CompatibilitySection({ opportunity }: { opportunity: MockOpportunity }) {
  // O anúncio fica no localStorage: só dá para comparar no navegador.
  const isClient = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );

  if (!isClient) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted" aria-busy="true" />;
  }

  return <CompatibilityContent opportunity={opportunity} />;
}

function CompatibilityContent({ opportunity }: { opportunity: MockOpportunity }) {
  const [stored] = useState(getStoredOnboarding);
  const compatibility = getCompatibility(stored, opportunity);

  if (!compatibility) {
    return (
      <section aria-labelledby="compatibilidade" className="rounded-xl border bg-card p-4">
        <h2 id="compatibilidade" className="font-semibold">
          Compatibilidade
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Publique seu anúncio para ver a volta e a compatibilidade com o seu veículo.
        </p>
        <Button size="sm" className="mt-3" asChild>
          <Link href="/onboarding">
            Anunciar meu veículo
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>
    );
  }

  return (
    <section aria-labelledby="compatibilidade" className="rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="compatibilidade" className="font-semibold">
            Compatibilidade
          </h2>
          <p className="text-xs text-muted-foreground">Com o seu anúncio</p>
        </div>
        <p className="text-right">
          <span className="block text-2xl font-bold text-primary tabular-nums">
            {opportunity.compatibilidade}%
          </span>
          <span className="text-[11px] text-muted-foreground">compatível</span>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <DifferenceBadge diferenca={compatibility.diferenca} />
        {compatibility.desejado && (
          <Badge variant="secondary">
            <Sparkles aria-hidden="true" />
            Você procura este modelo
          </Badge>
        )}
      </div>

      <ul className="mt-3 grid gap-2" aria-label="Motivos da compatibilidade">
        {compatibility.reasons.map(({ ok, text }) => (
          <li key={text} className="flex items-start gap-2 text-sm">
            {ok ? (
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-green-700" aria-label="Atende" />
            ) : (
              <CircleX className="mt-0.5 size-4 shrink-0 text-amber-700" aria-label="Não atende" />
            )}
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function InterestSection({ opportunity }: { opportunity: MockOpportunity }) {
  const isClient = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );

  return (
    <section aria-labelledby="interesse" className="rounded-xl border bg-card p-4">
      <h2 id="interesse" className="flex items-center gap-2 font-semibold">
        <HeartHandshake className="size-5 text-primary" aria-hidden="true" />
        Gostou da troca?
      </h2>
      {isClient ? (
        <InterestContent opportunity={opportunity} />
      ) : (
        <div className="mt-3 h-16 animate-pulse rounded-lg bg-muted" aria-busy="true" />
      )}
    </section>
  );
}

function InterestContent({ opportunity }: { opportunity: MockOpportunity }) {
  const [stored] = useState(getStoredOnboarding);
  const [decisions, setDecisions] = useState(getStoredDecisions);

  // Sem anúncio publicado, não há com o que propor a troca.
  if (!stored.published) {
    return (
      <p className="mt-1 text-sm text-muted-foreground">
        Publique seu anúncio para demonstrar interesse nesta troca.
      </p>
    );
  }

  return (
    <InterestActions
      className="mt-1"
      showMessage
      opportunity={opportunity}
      decision={decisions[opportunity.id]}
      onDecide={(decision) => setDecisions(saveDecision(opportunity.id, decision))}
    />
  );
}

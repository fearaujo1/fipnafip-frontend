"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Car,
  ChevronRight,
  EyeOff,
  FileSearch,
  HeartHandshake,
  Info,
  MapPin,
  MessageCircle,
  Pencil,
  ShieldCheck,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";

import {
  getCompatibleOpportunities,
  getDashboardStats,
  type CompatibleOpportunity,
  type TradeDifference,
} from "@/components/dashboard/dashboard-data";
import {
  formatCurrency,
  formatKm,
  getPublicListing,
  getStoredOnboarding,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import { getMatchGroups, getStoredDecisions } from "@/components/matches/matches-data";
import { getConversations, getStoredConversations } from "@/components/messages/messages-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockConversations } from "@/lib/mock/conversations";
import { mockOpportunities } from "@/lib/mock/opportunities";
import { cn } from "@/lib/utils";

const MAX_OPPORTUNITIES = 3;

function subscribeToClient() {
  return () => {};
}

export function Dashboard() {
  // O localStorage só existe no navegador: evita diferença com o HTML estático.
  const isClient = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="mx-auto grid max-w-6xl gap-4" aria-busy="true">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return <DashboardContent />;
}

function DashboardContent() {
  const [stored] = useState<StoredOnboarding>(getStoredOnboarding);
  const [decisions] = useState(getStoredDecisions);

  if (!stored.published) {
    return <PublishPrompt hasDraft={stored.currentStep > 1} />;
  }

  // Trocas recusadas saem do painel.
  const opportunities = getCompatibleOpportunities(stored.data, mockOpportunities).filter(
    (item) => decisions[item.id] !== "recusado"
  );
  const groups = getMatchGroups(stored, mockOpportunities, decisions);
  const conversations = getConversations(groups.matches, mockConversations, getStoredConversations());
  const stats = getDashboardStats(groups, conversations);

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Olá! Que bom ter você aqui</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Veja o que aconteceu com o seu anúncio.
        </p>
      </header>

      <section aria-label="Resumo" className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatCard
          label="Matches"
          value={stats.matches}
          href="/matches"
          icon={HeartHandshake}
        />
        <StatCard
          label="Interesses recebidos"
          value={stats.interessesRecebidos}
          href="/matches"
          icon={Star}
        />
        <StatCard
          label="Mensagens não lidas"
          value={stats.mensagensNaoLidas}
          href="/mensagens"
          icon={MessageCircle}
        />
      </section>

      {/* No celular, as oportunidades vêm logo após o anúncio. */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <MyListingCard stored={stored} />
        <OpportunitiesSection opportunities={opportunities} />
        <SafetyCard />
      </div>
    </div>
  );
}

function PublishPrompt({ hasDraft }: { hasDraft: boolean }) {
  return (
    <section className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">Boas-vindas ao FIPnaFIP</h1>
      <div className="mt-6 flex flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
          <Car className="size-7" aria-hidden="true" />
        </span>
        <p className="text-base font-semibold">
          {hasDraft ? "Seu anúncio ainda não foi publicado" : "Anuncie seu veículo para começar"}
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Com o veículo publicado, mostramos aqui as oportunidades de troca compatíveis
          com o que você tem e com o que você procura.
        </p>
        <Button className="mt-6" asChild>
          <Link href="/onboarding">
            {hasDraft ? "Continuar cadastro" : "Anunciar meu veículo"}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

type StatCardProps = {
  label: string;
  value: number;
  href: string;
  icon: LucideIcon;
};

function StatCard({ label, value, href, icon: Icon }: StatCardProps) {
  return (
    <Link
      href={href}
      aria-label={`${label}: ${value}`}
      className="group flex flex-col gap-2 rounded-xl border bg-card p-3 transition-colors hover:border-primary/40 hover:bg-primary-light/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary-light text-primary">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="text-2xl font-bold tabular-nums">{value}</span>
      <span className="text-xs leading-tight text-muted-foreground sm:text-sm">{label}</span>
    </Link>
  );
}

function MyListingCard({ stored }: { stored: StoredOnboarding }) {
  // Apenas dados públicos: a placa nunca aparece aqui.
  const listing = getPublicListing(stored.data);
  const details = [listing.ano, formatKm(listing.quilometragem)].filter(Boolean).join(" · ");

  return (
    <section aria-labelledby="meu-anuncio" className="min-w-0 overflow-hidden rounded-xl border bg-card lg:col-start-1">
      <div className="flex aspect-[16/7] flex-col items-center justify-center gap-1 bg-muted text-muted-foreground">
        <Car className="size-8" aria-hidden="true" />
        <span className="text-xs">As fotos ainda não ficam salvas</span>
      </div>

      <div className="grid gap-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="meu-anuncio" className="text-xs font-medium text-muted-foreground">
              Seu anúncio
            </h2>
            <p className="font-semibold break-words">{listing.nome || "Veículo sem nome"}</p>
            {details && <p className="text-sm text-muted-foreground">{details}</p>}
          </div>
          <Badge variant={stored.paused ? "outline" : "default"} className="shrink-0">
            {stored.paused ? "Pausado" : "Publicado"}
          </Badge>
        </div>

        {stored.paused && (
          <p className="flex items-start gap-2 rounded-lg bg-primary-light p-3 text-xs text-primary-hover">
            <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Seu anúncio está pausado e não aparece para outras pessoas.
          </p>
        )}

        {listing.local && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {listing.local}
          </p>
        )}

        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-xs text-muted-foreground">Referência FIPE</dt>
            <dd className="text-sm font-semibold">{formatCurrency(listing.valorFipe) || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Valor pretendido</dt>
            <dd className="text-sm font-semibold">
              {formatCurrency(listing.valorPretendido) || "—"}
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/onboarding">
              <Pencil aria-hidden="true" />
              Editar
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/meus-veiculos">Meus veículos</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function OpportunitiesSection({ opportunities }: { opportunities: CompatibleOpportunity[] }) {
  const shown = opportunities.slice(0, MAX_OPPORTUNITIES);

  return (
    <section aria-labelledby="oportunidades" className="min-w-0 rounded-xl border bg-card lg:col-span-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
      <div className="flex items-center justify-between gap-3 border-b p-4">
        <div>
          <h2 id="oportunidades" className="font-semibold">
            Oportunidades compatíveis
          </h2>
          <p className="text-xs text-muted-foreground">
            Dentro da distância e dos limites de volta que você informou.
          </p>
        </div>
        <Badge variant="outline" className="shrink-0">
          Demonstração
        </Badge>
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-10 text-center">
          <Sparkles className="mb-3 size-7 text-primary" aria-hidden="true" />
          <p className="font-medium">Nenhuma oportunidade por enquanto</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Não encontramos veículos dentro da sua distância máxima e dos seus limites
            de volta. Você pode ajustar esses valores no seu anúncio.
          </p>
          <Button variant="outline" size="sm" className="mt-4" asChild>
            <Link href="/onboarding">Ajustar valores</Link>
          </Button>
        </div>
      ) : (
        <>
          <ul className="divide-y">
            {shown.map((opportunity) => (
              <OpportunityItem key={opportunity.id} opportunity={opportunity} />
            ))}
          </ul>
          <div className="border-t p-2">
            <Button variant="ghost" className="w-full text-primary" asChild>
              <Link href="/matches">
                Ver todas as oportunidades ({opportunities.length})
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

export const statusLabels: Record<CompatibleOpportunity["status"], string | null> = {
  novo: "Novo",
  interesse_recebido: "Tem interesse em você",
  visto: null,
};

function OpportunityItem({ opportunity }: { opportunity: CompatibleOpportunity }) {
  const { vehicle } = opportunity;
  const status = statusLabels[opportunity.status];

  return (
    <li>
      <Link
        href={`/veiculos/${opportunity.id}`}
        className="flex gap-3 p-4 transition-colors hover:bg-primary-light/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Car className="size-6" aria-hidden="true" />
        </span>

        <div className="grid min-w-0 flex-1 gap-1.5">
          <p className="font-medium break-words">
            {vehicle.marca} {vehicle.modelo}{" "}
            <span className="font-normal text-muted-foreground">{vehicle.versao}</span>
          </p>
          <p className="text-sm font-medium">FIPE {formatCurrency(String(vehicle.valorFipe))}</p>
          <p className="text-xs text-muted-foreground">
            {vehicle.ano} · {formatKm(vehicle.quilometragem)} · {opportunity.distanciaKm} km de você
          </p>
          <div className="flex flex-wrap gap-1.5">
            <DifferenceBadge diferenca={opportunity.diferenca} />
            {opportunity.desejado && (
              <Badge variant="secondary">
                <Sparkles aria-hidden="true" />
                Você procura este modelo
              </Badge>
            )}
            {status && (
              <Badge variant={opportunity.status === "novo" ? "default" : "outline"}>{status}</Badge>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-lg font-bold text-primary tabular-nums">{opportunity.compatibilidade}%</p>
          <p className="text-[11px] text-muted-foreground">compatível</p>
        </div>
      </Link>
    </li>
  );
}

export function describeDifference(diferenca: TradeDifference) {
  if (diferenca.tipo === "sem_volta") return "Troca sem volta";
  const valor = formatCurrency(String(diferenca.valor));
  return diferenca.tipo === "receber" ? `Você recebe ${valor}` : `Você paga ${valor}`;
}

export function DifferenceBadge({ diferenca }: { diferenca: TradeDifference }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-4xl px-2 text-xs font-medium whitespace-nowrap",
        diferenca.tipo === "receber" && "bg-green-50 text-green-800",
        diferenca.tipo === "pagar" && "bg-amber-50 text-amber-800",
        diferenca.tipo === "sem_volta" && "bg-muted text-foreground"
      )}
    >
      {describeDifference(diferenca)}
    </span>
  );
}

const safetySteps = [
  { icon: BadgeCheck, label: "Validar sua identidade" },
  { icon: FileSearch, label: "Consultar o histórico do veículo" },
  { icon: ShieldCheck, label: "Agendar uma vistoria antes da troca" },
];

function SafetyCard() {
  return (
    <section aria-labelledby="seguranca" className="min-w-0 rounded-xl border bg-card p-4 lg:col-start-1">
      <h2 id="seguranca" className="flex items-center gap-2 font-semibold">
        <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
        Troque com segurança
      </h2>
      <ul className="mt-3 grid gap-2">
        {safetySteps.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-sm">
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            <span className="text-xs text-muted-foreground">Em breve</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-start gap-2 rounded-lg bg-primary-light p-3 text-xs text-primary-hover">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        A tabela FIPE é apenas uma referência. O valor final da troca é combinado entre vocês.
      </p>
    </section>
  );
}

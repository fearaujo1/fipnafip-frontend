"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Car, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";

import { DifferenceBadge, statusLabels } from "@/components/dashboard/dashboard";
import {
  canCompare,
  countActiveFilters,
  defaultFilters,
  distanceOptions,
  exploreOpportunities,
  getFipeRangeError,
  orderOptions,
  type ExploreFilters,
  type ExploreOrder,
  type ExploreResult,
} from "@/components/explore/explore-data";
import {
  formatCurrency,
  formatKm,
  getCurrencyDigits,
  getStoredOnboarding,
  type StoredOnboarding,
} from "@/components/onboarding/onboarding-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockOpportunities } from "@/lib/mock/opportunities";
import { cn } from "@/lib/utils";

function subscribeToClient() {
  return () => {};
}

export function Explore() {
  // O anúncio fica no localStorage: evita diferença com o HTML estático.
  const isClient = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:sr-only">Explorar</h1>
        <p className="mt-1 text-sm text-muted-foreground lg:mt-0">
          Busque veículos anunciados para troca e filtre por modelo, valor FIPE e distância.
        </p>
      </header>

      {isClient ? (
        <ExploreContent />
      ) : (
        <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />
      )}
    </div>
  );
}

function ExploreContent() {
  const [stored] = useState<StoredOnboarding>(getStoredOnboarding);
  const [filters, setFilters] = useState<ExploreFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);

  const results = exploreOpportunities(mockOpportunities, filters, stored);
  const activeFilters = countActiveFilters(filters);

  function update<K extends keyof ExploreFilters>(field: K, value: ExploreFilters[K]) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function clear() {
    setFilters((current) => ({ ...defaultFilters, ordem: current.ordem }));
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
      <div className="grid gap-3 lg:contents">
        <div className="flex gap-2 lg:hidden">
          <SearchField value={filters.busca} onChange={(value) => update("busca", value)} />
          <Button
            variant="outline"
            className="h-9 shrink-0"
            aria-expanded={showFilters}
            aria-controls="filtros"
            onClick={() => setShowFilters((current) => !current)}
          >
            <SlidersHorizontal aria-hidden="true" />
            Filtros
            {activeFilters > 0 && (
              <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                {activeFilters}
              </span>
            )}
          </Button>
        </div>

        <FiltersPanel
          filters={filters}
          stored={stored}
          activeFilters={activeFilters}
          update={update}
          onClear={clear}
          className={cn(!showFilters && "hidden", "lg:block")}
        />
      </div>

      <section aria-labelledby="resultados" className="grid min-w-0 gap-4">
        <div className="hidden lg:block">
          <SearchField value={filters.busca} onChange={(value) => update("busca", value)} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="resultados" className="text-sm font-medium" aria-live="polite">
            {results.length === 1
              ? "1 veículo encontrado"
              : `${results.length} veículos encontrados`}
          </h2>
          <div className="flex items-center gap-2">
            <Badge variant="outline">Demonstração</Badge>
            <Label htmlFor="ordem" className="sr-only">
              Ordenar por
            </Label>
            <Select
              value={filters.ordem}
              onValueChange={(value) => update("ordem", value as ExploreOrder)}
            >
              <SelectTrigger id="ordem" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" sideOffset={1}>
                {orderOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-10 text-center">
            <Search className="mb-3 size-7 text-primary" aria-hidden="true" />
            <p className="font-medium">Nenhum veículo encontrado</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Tente buscar outro modelo ou ampliar os filtros.
            </p>
            {activeFilters > 0 && (
              <Button variant="outline" size="sm" className="mt-4" onClick={clear}>
                Limpar filtros
              </Button>
            )}
          </div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {results.map((result) => (
              <ResultCard key={result.id} result={result} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();

  return (
    <div className="relative flex-1">
      <Label htmlFor={id} className="sr-only">
        Buscar por marca ou modelo
      </Label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar por marca ou modelo"
        className="h-9 pl-9"
      />
    </div>
  );
}

type FiltersPanelProps = {
  filters: ExploreFilters;
  stored: StoredOnboarding;
  activeFilters: number;
  update: <K extends keyof ExploreFilters>(field: K, value: ExploreFilters[K]) => void;
  onClear: () => void;
  className?: string;
};

function FiltersPanel({ filters, stored, activeFilters, update, onClear, className }: FiltersPanelProps) {
  const rangeError = getFipeRangeError(filters);
  const comparable = canCompare(stored);

  const fipeFields = [
    { field: "fipeMin", label: "FIPE mínima" },
    { field: "fipeMax", label: "FIPE máxima" },
  ] as const;

  const checks = [
    { field: "apenasLimites", label: "Só trocas dentro dos meus limites de volta" },
    { field: "apenasDesejados", label: "Só modelos que eu procuro" },
  ] as const;

  return (
    <aside
      id="filtros"
      aria-labelledby="filtros-titulo"
      className={cn("rounded-xl border bg-card p-4 lg:sticky lg:top-24", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="filtros-titulo" className="font-semibold">
          Filtros
        </h2>
        {activeFilters > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <X aria-hidden="true" />
            Limpar filtros
          </Button>
        )}
      </div>

      <div className="mt-4 grid gap-5">
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">Valor FIPE</legend>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {fipeFields.map(({ field, label }) => (
              <div key={field} className="grid gap-1.5">
                <Label htmlFor={field} className="text-xs font-normal text-muted-foreground">
                  {label}
                </Label>
                <Input
                  id={field}
                  type="text"
                  inputMode="numeric"
                  value={formatCurrency(filters[field])}
                  onChange={(event) => update(field, getCurrencyDigits(event.target.value))}
                  placeholder="R$ 0,00"
                  aria-invalid={Boolean(rangeError)}
                  aria-describedby={rangeError ? "fipe-erro" : undefined}
                />
              </div>
            ))}
          </div>
          {rangeError && (
            <p id="fipe-erro" role="alert" className="text-xs text-destructive">
              {rangeError}
            </p>
          )}
        </fieldset>

        <div className="grid gap-2">
          <Label htmlFor="distancia">Distância</Label>
          <Select
            value={filters.distanciaMax || "qualquer"}
            onValueChange={(value) => update("distanciaMax", value === "qualquer" ? "" : value)}
          >
            <SelectTrigger id="distancia" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper" sideOffset={1}>
              {distanceOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <fieldset className="grid gap-3" disabled={!comparable}>
          <legend className="mb-1 text-sm font-medium">Com o meu anúncio</legend>
          {checks.map(({ field, label }) => (
            <div key={field} className="flex items-start gap-3">
              <Checkbox
                id={field}
                className="mt-0.5"
                checked={comparable && filters[field]}
                disabled={!comparable}
                onCheckedChange={(checked) => update(field, checked === true)}
              />
              <Label htmlFor={field} className="leading-snug font-normal">
                {label}
              </Label>
            </div>
          ))}
          {!comparable && (
            <p className="text-xs text-muted-foreground">
              <Link href="/onboarding" className="text-primary underline-offset-4 hover:underline">
                Publique seu anúncio
              </Link>{" "}
              para comparar a volta e os modelos que você procura.
            </p>
          )}
        </fieldset>
      </div>
    </aside>
  );
}

function ResultCard({ result }: { result: ExploreResult }) {
  const { vehicle } = result;
  const status = statusLabels[result.status];

  return (
    <li className="min-w-0">
      <Link
        href={`/veiculos/${result.id}`}
        className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-primary-light/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <div className="flex gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Car className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium break-words">
              {vehicle.marca} {vehicle.modelo}{" "}
              <span className="font-normal text-muted-foreground">{vehicle.versao}</span>
            </p>
            <p className="text-sm font-medium">FIPE {formatCurrency(String(vehicle.valorFipe))}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-lg font-bold text-primary tabular-nums">{result.compatibilidade}%</p>
            <p className="text-[11px] text-muted-foreground">compatível</p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {vehicle.ano} · {formatKm(vehicle.quilometragem)} · {vehicle.cidade} - {vehicle.estado} ·{" "}
          {result.distanciaKm} km de você
        </p>

        <div className="flex flex-wrap gap-1.5">
          {result.diferenca && <DifferenceBadge diferenca={result.diferenca} />}
          {result.dentroDosLimites === false && (
            <Badge variant="outline">Fora dos seus limites de volta</Badge>
          )}
          {result.desejado && (
            <Badge variant="secondary">
              <Sparkles aria-hidden="true" />
              Você procura este modelo
            </Badge>
          )}
          {status && (
            <Badge variant={result.status === "novo" ? "default" : "outline"}>{status}</Badge>
          )}
        </div>
      </Link>
    </li>
  );
}

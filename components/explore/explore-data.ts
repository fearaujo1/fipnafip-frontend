import {
  getTradeDifference,
  isDesiredVehicle,
  isWithinDistance,
  isWithinLimits,
  type TradeDifference,
} from "@/components/dashboard/dashboard-data";
import type { StoredOnboarding } from "@/components/onboarding/onboarding-data";
import type { MockOpportunity } from "@/lib/mock/opportunities";

export type ExploreOrder = "compatibilidade" | "distancia" | "menor_fipe" | "maior_fipe";

export type ExploreFilters = {
  busca: string;
  /** Em centavos; vazio não limita. */
  fipeMin: string;
  fipeMax: string;
  /** Em km; vazio não limita. */
  distanciaMax: string;
  apenasLimites: boolean;
  apenasDesejados: boolean;
  ordem: ExploreOrder;
};

export const defaultFilters: ExploreFilters = {
  busca: "",
  fipeMin: "",
  fipeMax: "",
  distanciaMax: "",
  apenasLimites: false,
  apenasDesejados: false,
  ordem: "compatibilidade",
};

export const distanceOptions = [
  { value: "qualquer", label: "Qualquer distância" },
  { value: "10", label: "Até 10 km" },
  { value: "25", label: "Até 25 km" },
  { value: "50", label: "Até 50 km" },
  { value: "100", label: "Até 100 km" },
];

export const orderOptions: { value: ExploreOrder; label: string }[] = [
  { value: "compatibilidade", label: "Mais compatíveis" },
  { value: "distancia", label: "Mais próximos" },
  { value: "menor_fipe", label: "Menor valor FIPE" },
  { value: "maior_fipe", label: "Maior valor FIPE" },
];

export type ExploreResult = MockOpportunity & {
  /** Só existe com anúncio publicado. */
  diferenca: TradeDifference | null;
  desejado: boolean;
  dentroDosLimites: boolean | null;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Todas as palavras da busca precisam aparecer na marca, no modelo ou na versão. */
export function matchesSearch(opportunity: MockOpportunity, busca: string) {
  const terms = normalize(busca).split(/\s+/).filter(Boolean);
  const { marca, modelo, versao } = opportunity.vehicle;
  const text = normalize(`${marca} ${modelo} ${versao}`);
  return terms.every((term) => text.includes(term));
}

export function getFipeRangeError(filters: Pick<ExploreFilters, "fipeMin" | "fipeMax">) {
  const { fipeMin, fipeMax } = filters;
  return fipeMin && fipeMax && Number(fipeMin) > Number(fipeMax)
    ? "O valor mínimo não pode ser maior que o máximo."
    : "";
}

/** Filtros que dependem de um anúncio publicado para comparar. */
export function canCompare(stored: StoredOnboarding) {
  return stored.published && Number(stored.data.valorFipe) > 0;
}

export function countActiveFilters(filters: ExploreFilters) {
  return [
    filters.busca.trim(),
    filters.fipeMin,
    filters.fipeMax,
    filters.distanciaMax,
    filters.apenasLimites,
    filters.apenasDesejados,
  ].filter(Boolean).length;
}

const sorters: Record<ExploreOrder, (a: ExploreResult, b: ExploreResult) => number> = {
  compatibilidade: (a, b) => b.compatibilidade - a.compatibilidade,
  distancia: (a, b) => a.distanciaKm - b.distanciaKm,
  menor_fipe: (a, b) => a.vehicle.valorFipe - b.vehicle.valorFipe,
  maior_fipe: (a, b) => b.vehicle.valorFipe - a.vehicle.valorFipe,
};

export function exploreOpportunities(
  opportunities: MockOpportunity[],
  filters: ExploreFilters,
  stored: StoredOnboarding
): ExploreResult[] {
  const comparable = canCompare(stored);
  const myFipe = Number(stored.data.valorFipe);
  // Um intervalo inválido é avisado na tela e não filtra nada.
  const useRange = !getFipeRangeError(filters);
  const fipeMin = useRange && filters.fipeMin ? Number(filters.fipeMin) : 0;
  const fipeMax = useRange && filters.fipeMax ? Number(filters.fipeMax) : Infinity;

  return opportunities
    .map((opportunity) => {
      const diferenca = comparable
        ? getTradeDifference(myFipe, opportunity.vehicle.valorFipe)
        : null;

      return {
        ...opportunity,
        diferenca,
        desejado:
          comparable && isDesiredVehicle(opportunity.vehicle, stored.data.veiculosDesejados),
        dentroDosLimites: diferenca ? isWithinLimits(diferenca, stored.data) : null,
      };
    })
    .filter(
      (result) =>
        matchesSearch(result, filters.busca) &&
        result.vehicle.valorFipe >= fipeMin &&
        result.vehicle.valorFipe <= fipeMax &&
        isWithinDistance(result.distanciaKm, filters.distanciaMax) &&
        (!filters.apenasLimites || result.dentroDosLimites === true) &&
        (!filters.apenasDesejados || result.desejado)
    )
    .sort(sorters[filters.ordem]);
}

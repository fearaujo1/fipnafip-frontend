import {
  getCompatibleOpportunities,
  getTradeDifference,
  isDesiredVehicle,
  type CompatibleOpportunity,
} from "@/components/dashboard/dashboard-data";
import type { StoredOnboarding } from "@/components/onboarding/onboarding-data";
import type { MockOpportunity } from "@/lib/mock/opportunities";
import { notifyStorageChange } from "@/lib/storage-events";

/** Só ids e decisões: nada de dados pessoais ou imagens. */
export const INTERESTS_KEY = "fipnafip:interesses";

export type Decision = "interessado" | "recusado";

export type Decisions = Record<string, Decision>;

function isDecision(value: unknown): value is Decision {
  return value === "interessado" || value === "recusado";
}

export function getStoredDecisions(): Decisions {
  if (typeof window === "undefined") return {};

  const raw = window.localStorage.getItem(INTERESTS_KEY);
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};

    return Object.fromEntries(
      Object.entries(parsed).filter(([, value]) => isDecision(value))
    ) as Decisions;
  } catch {
    window.localStorage.removeItem(INTERESTS_KEY);
    return {};
  }
}

/** `null` desfaz a decisão. Devolve as decisões atualizadas. */
export function saveDecision(id: string, decision: Decision | null): Decisions {
  const next = { ...getStoredDecisions() };
  if (decision) next[id] = decision;
  else delete next[id];
  window.localStorage.setItem(INTERESTS_KEY, JSON.stringify(next));
  notifyStorageChange();
  return next;
}

export function clearStoredDecisions() {
  window.localStorage.removeItem(INTERESTS_KEY);
  notifyStorageChange();
}

/** Há match quando os dois lados demonstraram interesse. */
export function isMatch(opportunity: MockOpportunity, decision: Decision | undefined) {
  return decision === "interessado" && opportunity.status === "interesse_recebido";
}

export type MatchGroups = {
  /** Interesse dos dois lados: a conversa é liberada. */
  matches: CompatibleOpportunity[];
  /** A outra pessoa tem interesse e você ainda não respondeu. */
  recebidos: CompatibleOpportunity[];
  /** Você tem interesse e aguarda a resposta. */
  enviados: CompatibleOpportunity[];
  recusados: CompatibleOpportunity[];
};

/**
 * Agrupa as oportunidades compatíveis com o anúncio e as que você já
 * respondeu (mesmo fora dos seus limites, como as vistas no Explorar).
 */
export function getMatchGroups(
  stored: StoredOnboarding,
  opportunities: MockOpportunity[],
  decisions: Decisions
): MatchGroups {
  const compatible = getCompatibleOpportunities(stored.data, opportunities);
  const compatibleIds = new Set(compatible.map((item) => item.id));
  const myFipe = Number(stored.data.valorFipe);

  const decidedElsewhere = opportunities
    .filter((item) => decisions[item.id] && !compatibleIds.has(item.id))
    .map((item) => ({
      ...item,
      diferenca: getTradeDifference(myFipe, item.vehicle.valorFipe),
      desejado: isDesiredVehicle(item.vehicle, stored.data.veiculosDesejados),
    }));

  const groups: MatchGroups = { matches: [], recebidos: [], enviados: [], recusados: [] };

  for (const item of [...compatible, ...decidedElsewhere]) {
    const decision = decisions[item.id];

    if (decision === "recusado") groups.recusados.push(item);
    else if (isMatch(item, decision)) groups.matches.push(item);
    else if (decision === "interessado") groups.enviados.push(item);
    else if (item.status === "interesse_recebido") groups.recebidos.push(item);
  }

  return groups;
}

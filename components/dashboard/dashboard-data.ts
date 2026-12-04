import {
  isSameVehicle,
  type DesiredVehicle,
  type OnboardingData,
} from "@/components/onboarding/onboarding-data";
import { countUnreadMessages, type MockConversation } from "@/lib/mock/conversations";
import type { MockOpportunity, MockVehicle } from "@/lib/mock/opportunities";

export type TradeDifference = {
  /** Do ponto de vista do dono do anúncio. */
  tipo: "receber" | "pagar" | "sem_volta";
  /** Em centavos, sempre positivo. */
  valor: number;
};

export type CompatibleOpportunity = MockOpportunity & {
  diferenca: TradeDifference;
  desejado: boolean;
};

export type DashboardStats = {
  novosMatches: number;
  interessesRecebidos: number;
  mensagensNaoLidas: number;
};

function toCents(value: string) {
  const cents = Number(value);
  return Number.isFinite(cents) && cents > 0 ? cents : 0;
}

/** Diferença pela tabela FIPE: quem tem o veículo mais barato paga a volta. */
export function getTradeDifference(myFipe: number, theirFipe: number): TradeDifference {
  const diff = myFipe - theirFipe;
  if (diff === 0) return { tipo: "sem_volta", valor: 0 };
  return diff > 0 ? { tipo: "receber", valor: diff } : { tipo: "pagar", valor: -diff };
}

export function isWithinLimits(diferenca: TradeDifference, data: OnboardingData) {
  if (diferenca.tipo === "sem_volta") return true;
  const limite = diferenca.tipo === "pagar" ? data.diferencaPagar : data.diferencaReceber;
  return diferenca.valor <= toCents(limite);
}

/** Sem distância informada, não limita. */
export function isWithinDistance(distanciaKm: number, raio: string) {
  const max = Number(raio);
  return !raio || !Number.isFinite(max) || max <= 0 || distanciaKm <= max;
}

/** Um veículo desejado sem modelo aceita qualquer modelo da marca. */
export function isDesiredVehicle(vehicle: Pick<MockVehicle, "marca" | "modelo">, desired: DesiredVehicle[]) {
  return desired.some((item) =>
    item.modelo.trim() ? isSameVehicle(item, vehicle) : item.marca === vehicle.marca
  );
}

/**
 * Oportunidades dentro da distância máxima e cuja volta cabe nos limites
 * informados no onboarding.
 * Modelos desejados vêm primeiro; depois, as mais compatíveis.
 */
export function getCompatibleOpportunities(
  data: OnboardingData,
  opportunities: MockOpportunity[]
): CompatibleOpportunity[] {
  const myFipe = toCents(data.valorFipe);
  if (!myFipe) return [];

  return opportunities
    .map((opportunity) => ({
      ...opportunity,
      diferenca: getTradeDifference(myFipe, opportunity.vehicle.valorFipe),
      desejado: isDesiredVehicle(opportunity.vehicle, data.veiculosDesejados),
    }))
    .filter(
      (opportunity) =>
        isWithinDistance(opportunity.distanciaKm, data.raio) &&
        isWithinLimits(opportunity.diferenca, data)
    )
    .sort(
      (a, b) =>
        Number(b.desejado) - Number(a.desejado) || b.compatibilidade - a.compatibilidade
    );
}

export function getDashboardStats(
  opportunities: CompatibleOpportunity[],
  conversations: MockConversation[]
): DashboardStats {
  return {
    novosMatches: opportunities.filter((item) => item.status === "novo").length,
    interessesRecebidos: opportunities.filter((item) => item.status === "interesse_recebido").length,
    mensagensNaoLidas: countUnreadMessages(conversations),
  };
}

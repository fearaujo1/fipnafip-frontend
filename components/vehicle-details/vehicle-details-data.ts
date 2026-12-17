import {
  getTradeDifference,
  isDesiredVehicle,
  isWithinDistance,
  isWithinLimits,
  type TradeDifference,
} from "@/components/dashboard/dashboard-data";
import { formatCurrency, type StoredOnboarding } from "@/components/onboarding/onboarding-data";
import { mockOpportunities, type MockOpportunity } from "@/lib/mock/opportunities";

export function getOpportunity(id: string, opportunities = mockOpportunities) {
  return opportunities.find((opportunity) => opportunity.id === id) ?? null;
}

export type CompatibilityReason = {
  ok: boolean;
  text: string;
};

export type Compatibility = {
  diferenca: TradeDifference;
  /** O modelo está entre os veículos desejados. */
  desejado: boolean;
  reasons: CompatibilityReason[];
};

/**
 * Compara a oportunidade com o anúncio publicado.
 * Sem anúncio publicado ou sem FIPE informada, não há o que comparar.
 */
export function getCompatibility(
  stored: StoredOnboarding,
  opportunity: MockOpportunity
): Compatibility | null {
  const { data } = stored;
  const myFipe = Number(data.valorFipe);

  if (!stored.published || !Number.isFinite(myFipe) || myFipe <= 0) return null;

  const diferenca = getTradeDifference(myFipe, opportunity.vehicle.valorFipe);
  const desejado = isDesiredVehicle(opportunity.vehicle, data.veiculosDesejados);
  const reasons: CompatibilityReason[] = [];

  if (desejado) {
    reasons.push({ ok: true, text: "Está na lista de veículos que você procura." });
  }

  const distancia = `${opportunity.distanciaKm} km de você`;
  if (!data.raio || !(Number(data.raio) > 0)) {
    reasons.push({ ok: true, text: `Fica a cerca de ${distancia}.` });
  } else {
    reasons.push(
      isWithinDistance(opportunity.distanciaKm, data.raio)
        ? { ok: true, text: `Fica a cerca de ${distancia}, dentro dos ${data.raio} km que você aceita.` }
        : { ok: false, text: `Fica a cerca de ${distancia}, além dos ${data.raio} km que você aceita.` }
    );
  }

  if (diferenca.tipo === "sem_volta") {
    reasons.push({ ok: true, text: "Pela FIPE, a troca é sem volta." });
  } else {
    const valor = formatCurrency(String(diferenca.valor));
    const limite = diferenca.tipo === "pagar" ? data.diferencaPagar : data.diferencaReceber;
    const acao = diferenca.tipo === "pagar" ? "pagar" : "receber";
    const limiteTexto = formatCurrency(limite) || formatCurrency("0");

    reasons.push(
      isWithinLimits(diferenca, data)
        ? { ok: true, text: `Você ${acao}ia ${valor} de volta, dentro do limite de ${limiteTexto}.` }
        : { ok: false, text: `Você ${acao}ia ${valor} de volta, acima do limite de ${limiteTexto}.` }
    );
  }

  return { diferenca, desejado, reasons };
}

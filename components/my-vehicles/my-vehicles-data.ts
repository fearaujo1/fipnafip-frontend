import type { StoredOnboarding } from "@/components/onboarding/onboarding-data";

export type ListingStatus = "publicado" | "pausado" | "rascunho" | "sem_anuncio";

/** Situação do anúncio salvo neste dispositivo. */
export function getListingStatus(stored: StoredOnboarding): ListingStatus {
  if (stored.published) return stored.paused ? "pausado" : "publicado";
  // Mesmo critério do painel: só há rascunho depois da primeira etapa.
  return stored.currentStep > 1 ? "rascunho" : "sem_anuncio";
}

export const statusLabels: Record<Exclude<ListingStatus, "sem_anuncio">, string> = {
  publicado: "Publicado",
  pausado: "Pausado",
  rascunho: "Rascunho",
};

/** Pausar e reativar valem só para anúncios publicados. */
export function setListingPaused(stored: StoredOnboarding, paused: boolean): StoredOnboarding {
  if (!stored.published) return stored;
  return { ...stored, paused };
}

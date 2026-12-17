import { getCompatibleOpportunities } from "@/components/dashboard/dashboard-data";
import {
  getMatchGroups,
  getStoredDecisions,
  type MatchGroups,
} from "@/components/matches/matches-data";
import {
  getConversations,
  getStoredConversations,
  type Conversation,
} from "@/components/messages/messages-data";
import { getStoredOnboarding } from "@/components/onboarding/onboarding-data";
import {
  getStoredPreferences,
  type NotificationType,
} from "@/components/profile/preferences-data";
import { mockConversations } from "@/lib/mock/conversations";
import { mockOpportunities } from "@/lib/mock/opportunities";
import { notifyStorageChange } from "@/lib/storage-events";

/** Só os ids das notificações já lidas. */
export const NOTIFICATIONS_KEY = "fipnafip:notificacoes";

export type { NotificationType };

export type AppNotification = {
  /** Estável: a mesma situação gera sempre o mesmo id. */
  id: string;
  tipo: NotificationType;
  titulo: string;
  descricao: string;
  href: string;
  /** ISO 8601, quando se sabe. */
  data: string | null;
};

const MAX_READ_IDS = 200;

export function getReadNotifications(): string[] {
  if (typeof window === "undefined") return [];

  const raw = window.localStorage.getItem(NOTIFICATIONS_KEY);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    window.localStorage.removeItem(NOTIFICATIONS_KEY);
    return [];
  }
}

export function markNotificationsAsRead(ids: string[]) {
  const read = new Set(getReadNotifications());
  const before = read.size;
  ids.forEach((id) => read.add(id));
  if (read.size === before) return [...read];

  // Guarda só as mais recentes para não crescer sem limite.
  const next = [...read].slice(-MAX_READ_IDS);
  window.localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(next));
  notifyStorageChange();
  return next;
}

export function clearStoredNotifications() {
  window.localStorage.removeItem(NOTIFICATIONS_KEY);
  notifyStorageChange();
}

const name = ({ vehicle }: { vehicle: { marca: string; modelo: string } }) =>
  `${vehicle.marca} ${vehicle.modelo}`;

/**
 * Notificações do momento, a partir dos matches, interesses e conversas.
 * As sem data (matches) vêm primeiro; depois, da mais recente para a mais antiga.
 */
export function getNotifications(
  groups: Pick<MatchGroups, "matches" | "recebidos">,
  novas: { id: string; vehicle: { marca: string; modelo: string }; compatibilidade: number; atualizadaEm: string }[],
  conversations: Conversation[]
): AppNotification[] {
  const notifications: AppNotification[] = [
    ...groups.matches.map((item) => ({
      id: `match:${item.id}`,
      tipo: "match" as const,
      titulo: `É um match com o ${name(item)}!`,
      descricao: "Vocês dois têm interesse na troca. A conversa foi liberada.",
      href: `/mensagens/${item.id}`,
      data: null,
    })),

    // Uma notificação por mensagem recebida mais recente que ainda não foi lida.
    ...conversations.flatMap(({ opportunity, mensagens, naoLidas }) => {
      const last = mensagens.filter((message) => message.autor === "outro").at(-1);
      if (!last || naoLidas === 0) return [];
      return [
        {
          id: `mensagem:${last.id}`,
          tipo: "mensagem" as const,
          titulo:
            naoLidas === 1
              ? `Nova mensagem sobre o ${name(opportunity)}`
              : `${naoLidas} mensagens novas sobre o ${name(opportunity)}`,
          descricao: last.texto,
          href: `/mensagens/${opportunity.id}`,
          data: last.enviadaEm,
        },
      ];
    }),

    ...groups.recebidos.map((item) => ({
      id: `interesse:${item.id}`,
      tipo: "interesse" as const,
      titulo: `O dono de um ${name(item)} tem interesse no seu veículo`,
      descricao: "Demonstre interesse também para liberar a conversa.",
      href: `/veiculos/${item.id}`,
      data: item.atualizadaEm,
    })),

    ...novas.map((item) => ({
      id: `oportunidade:${item.id}`,
      tipo: "oportunidade" as const,
      titulo: `Nova oportunidade: ${name(item)}`,
      descricao: `${item.compatibilidade}% compatível com o seu anúncio.`,
      href: `/veiculos/${item.id}`,
      data: item.atualizadaEm,
    })),
  ];

  return notifications.sort((a, b) => {
    if (!a.data || !b.data) return Number(!b.data) - Number(!a.data);
    return Date.parse(b.data) - Date.parse(a.data);
  });
}

export function countUnreadNotifications(notifications: AppNotification[], read: string[]) {
  const readIds = new Set(read);
  return notifications.filter((item) => !readIds.has(item.id)).length;
}

/** Monta as notificações com tudo o que está salvo neste dispositivo. */
export function loadNotifications() {
  const stored = getStoredOnboarding();
  const read = getReadNotifications();

  if (!stored.published) return { published: false, notifications: [], read };

  const decisions = getStoredDecisions();
  const groups = getMatchGroups(stored, mockOpportunities, decisions);
  const conversations = getConversations(groups.matches, mockConversations, getStoredConversations());
  const novas = getCompatibleOpportunities(stored.data, mockOpportunities).filter(
    (item) => item.status === "novo" && !decisions[item.id]
  );

  // Tipos desligados no perfil não aparecem nem contam no sino.
  const preferences = getStoredPreferences();

  return {
    published: true,
    notifications: getNotifications(groups, novas, conversations).filter(
      (item) => preferences[item.tipo]
    ),
    read,
  };
}

export function getUnreadNotificationCount() {
  const { notifications, read } = loadNotifications();
  return countUnreadNotifications(notifications, read);
}

/** Número curto para o selo do sino. */
export function formatBadgeCount(count: number) {
  return count > 9 ? "9+" : String(count);
}

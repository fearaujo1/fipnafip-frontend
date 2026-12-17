import type { CompatibleOpportunity } from "@/components/dashboard/dashboard-data";
import { generateId } from "@/components/onboarding/onboarding-data";
import type { ChatMessage } from "@/lib/mock/conversations";
import { notifyStorageChange } from "@/lib/storage-events";

/** Só texto das mensagens enviadas e se a conversa foi lida. */
export const MESSAGES_KEY = "fipnafip:mensagens";

export const MAX_MESSAGE_LENGTH = 1000;

export type StoredConversation = {
  enviadas: ChatMessage[];
  /** A pessoa já abriu a conversa e viu as mensagens recebidas. */
  lida: boolean;
};

export type StoredConversations = Record<string, StoredConversation>;

export type Conversation = {
  opportunity: CompatibleOpportunity;
  mensagens: ChatMessage[];
  naoLidas: number;
  ultima: ChatMessage | null;
};

function isSentMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const message = value as Record<string, unknown>;
  return (
    typeof message.id === "string" &&
    message.autor === "voce" &&
    typeof message.texto === "string" &&
    typeof message.enviadaEm === "string" &&
    !Number.isNaN(Date.parse(message.enviadaEm))
  );
}

export function getStoredConversations(): StoredConversations {
  if (typeof window === "undefined") return {};

  const raw = window.localStorage.getItem(MESSAGES_KEY);
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};

    return Object.fromEntries(
      Object.entries(parsed).flatMap(([id, value]) => {
        if (typeof value !== "object" || value === null) return [];
        const conversation = value as Record<string, unknown>;
        return [
          [
            id,
            {
              enviadas: Array.isArray(conversation.enviadas)
                ? conversation.enviadas.filter(isSentMessage)
                : [],
              lida: conversation.lida === true,
            },
          ],
        ];
      })
    );
  } catch {
    window.localStorage.removeItem(MESSAGES_KEY);
    return {};
  }
}

function save(conversations: StoredConversations) {
  window.localStorage.setItem(MESSAGES_KEY, JSON.stringify(conversations));
  notifyStorageChange();
  return conversations;
}

/** Tira os espaços das pontas e limita o tamanho. */
export function cleanMessage(text: string) {
  return text.trim().slice(0, MAX_MESSAGE_LENGTH);
}

export function sendMessage(opportunityId: string, text: string, now = new Date()) {
  const texto = cleanMessage(text);
  const conversations = getStoredConversations();
  if (!texto) return conversations;

  const current = conversations[opportunityId] ?? { enviadas: [], lida: true };
  const message: ChatMessage = {
    id: generateId(),
    autor: "voce",
    texto,
    enviadaEm: now.toISOString(),
  };

  return save({
    ...conversations,
    // Responder também conta como ter lido.
    [opportunityId]: { enviadas: [...current.enviadas, message], lida: true },
  });
}

export function markAsRead(opportunityId: string) {
  const conversations = getStoredConversations();
  const current = conversations[opportunityId];
  if (current?.lida) return conversations;

  return save({
    ...conversations,
    [opportunityId]: { enviadas: current?.enviadas ?? [], lida: true },
  });
}

export function clearStoredConversations() {
  window.localStorage.removeItem(MESSAGES_KEY);
  notifyStorageChange();
}

const byDate = (a: ChatMessage, b: ChatMessage) =>
  Date.parse(a.enviadaEm) - Date.parse(b.enviadaEm);

/** Uma conversa para cada match, da mais recente para a mais antiga. */
export function getConversations(
  matches: CompatibleOpportunity[],
  received: Record<string, ChatMessage[]>,
  stored: StoredConversations
): Conversation[] {
  return matches
    .map((opportunity) => {
      const recebidas = received[opportunity.id] ?? [];
      const saved = stored[opportunity.id];
      const mensagens = [...recebidas, ...(saved?.enviadas ?? [])].sort(byDate);

      return {
        opportunity,
        mensagens,
        naoLidas: saved?.lida ? 0 : recebidas.length,
        ultima: mensagens.at(-1) ?? null,
      };
    })
    .sort((a, b) => {
      if (!a.ultima || !b.ultima) return Number(Boolean(b.ultima)) - Number(Boolean(a.ultima));
      return byDate(b.ultima, a.ultima);
    });
}

export function countUnread(conversations: Pick<Conversation, "naoLidas">[]) {
  return conversations.reduce((total, conversation) => total + conversation.naoLidas, 0);
}

const timeFormat = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const dayFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const fullDayFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });

/** Hora para mensagens de hoje; dia e mês para as anteriores. */
export function formatMessageDate(iso: string, now = new Date()) {
  const date = new Date(iso);
  return fullDayFormat.format(date) === fullDayFormat.format(now)
    ? timeFormat.format(date)
    : dayFormat.format(date);
}

/** Hora para mensagens de hoje; "16/12 às 18:42" para as anteriores. */
export function formatMessageStamp(iso: string, now = new Date()) {
  const date = new Date(iso);
  const time = timeFormat.format(date);
  return fullDayFormat.format(date) === fullDayFormat.format(now)
    ? time
    : `${dayFormat.format(date)} às ${time}`;
}

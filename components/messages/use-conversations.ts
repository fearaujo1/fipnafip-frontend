"use client";

import { useState } from "react";

import { getMatchGroups, getStoredDecisions } from "@/components/matches/matches-data";
import {
  getConversations,
  getStoredConversations,
  markAsRead,
  sendMessage,
  type StoredConversations,
} from "@/components/messages/messages-data";
import { getStoredOnboarding } from "@/components/onboarding/onboarding-data";
import { mockConversations } from "@/lib/mock/conversations";
import { mockOpportunities } from "@/lib/mock/opportunities";

/**
 * Conversas dos matches salvos neste dispositivo.
 * Com `openId`, marca essa conversa como lida ao abrir (se for um match).
 */
export function useConversations(openId?: string) {
  const [stored] = useState(getStoredOnboarding);
  const [decisions] = useState(getStoredDecisions);
  const matches = stored.published
    ? getMatchGroups(stored, mockOpportunities, decisions).matches
    : [];
  const isOpenMatch = Boolean(openId && matches.some((item) => item.id === openId));

  const [saved, setSaved] = useState<StoredConversations>(() =>
    // Só marca como lida uma conversa que existe de fato.
    openId && isOpenMatch ? markAsRead(openId) : getStoredConversations()
  );

  const conversations = getConversations(matches, mockConversations, saved);

  return {
    published: stored.published,
    conversations,
    current: conversations.find((item) => item.opportunity.id === openId) ?? null,
    send(text: string) {
      if (openId && isOpenMatch) setSaved(sendMessage(openId, text));
    },
  };
}

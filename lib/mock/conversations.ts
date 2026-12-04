// Conversas fictícias, liberadas após interesse mútuo.

export type MockConversation = {
  id: string;
  opportunityId: string;
  ultimaMensagem: string;
  naoLidas: number;
};

export const mockConversations: MockConversation[] = [
  {
    id: "conv-1",
    opportunityId: "op-1",
    ultimaMensagem: "Podemos marcar a vistoria no sábado?",
    naoLidas: 2,
  },
  {
    id: "conv-2",
    opportunityId: "op-4",
    ultimaMensagem: "Obrigado, vou pensar e te aviso.",
    naoLidas: 0,
  },
];

export function countUnreadMessages(conversations: MockConversation[]) {
  return conversations.reduce((total, conversation) => total + conversation.naoLidas, 0);
}

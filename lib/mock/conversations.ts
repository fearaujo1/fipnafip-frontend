// Mensagens fictícias que a outra pessoa já enviou. Só aparecem depois do
// match (interesse dos dois lados). Sem placa, endereço ou contato pessoal.

export type MessageAuthor = "voce" | "outro";

export type ChatMessage = {
  id: string;
  autor: MessageAuthor;
  texto: string;
  /** Data e hora em ISO 8601. */
  enviadaEm: string;
};

/** Por id da oportunidade. */
export const mockConversations: Record<string, ChatMessage[]> = {
  "op-1": [
    {
      id: "op-1-m1",
      autor: "outro",
      texto: "Oi! Gostei bastante do seu veículo e acho que a troca pode valer para nós dois.",
      enviadaEm: "2026-12-16T18:42:00-03:00",
    },
    {
      id: "op-1-m2",
      autor: "outro",
      texto: "Podemos marcar uma vistoria no sábado de manhã?",
      enviadaEm: "2026-12-16T18:43:00-03:00",
    },
  ],
  "op-6": [
    {
      id: "op-6-m1",
      autor: "outro",
      texto: "Olá! Tenho interesse na troca. O valor da volta pela FIPE funciona para você?",
      enviadaEm: "2026-12-15T10:05:00-03:00",
    },
  ],
};

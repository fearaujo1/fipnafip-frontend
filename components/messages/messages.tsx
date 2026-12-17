"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  HeartHandshake,
  MessageCircle,
  SendHorizontal,
  ShieldCheck,
} from "lucide-react";

import { DifferenceBadge } from "@/components/dashboard/dashboard";
import {
  MAX_MESSAGE_LENGTH,
  cleanMessage,
  formatMessageDate,
  formatMessageStamp,
  type Conversation,
} from "@/components/messages/messages-data";
import { useConversations } from "@/components/messages/use-conversations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

function subscribeToClient() {
  return () => {};
}

function useIsClient() {
  // Anúncio, matches e mensagens ficam no localStorage.
  return useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  );
}

function vehicleName({ opportunity }: Conversation) {
  return `${opportunity.vehicle.marca} ${opportunity.vehicle.modelo}`;
}

/* Lista de conversas (/mensagens) */

export function Messages() {
  const isClient = useIsClient();

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:sr-only">Mensagens</h1>
        <p className="mt-1 text-sm text-muted-foreground lg:mt-0">
          As conversas são liberadas quando os dois proprietários demonstram interesse.
        </p>
      </header>

      {isClient ? (
        <MessagesContent />
      ) : (
        <div className="h-72 animate-pulse rounded-xl bg-muted" aria-busy="true" />
      )}
    </div>
  );
}

function MessagesContent() {
  const { published, conversations } = useConversations();

  if (!published) return <PublishPrompt />;
  if (conversations.length === 0) return <NoConversations />;

  return <ConversationList conversations={conversations} />;
}

function PublishPrompt() {
  return (
    <EmptyState
      icon={MessageCircle}
      title="Publique seu anúncio para conversar"
      text="Com o veículo publicado, você pode demonstrar interesse nas trocas. Quando o interesse for dos dois lados, a conversa é liberada aqui."
      href="/onboarding"
      action="Anunciar meu veículo"
    />
  );
}

function NoConversations() {
  return (
    <EmptyState
      icon={HeartHandshake}
      title="Nenhuma conversa ainda"
      text="Quando você e outra pessoa demonstrarem interesse na troca, a conversa aparece aqui."
      href="/matches"
      action="Ver meus matches"
    />
  );
}

type EmptyStateProps = {
  icon: typeof MessageCircle;
  title: string;
  text: string;
  href: string;
  action: string;
};

function EmptyState({ icon: Icon, title, text, href, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      <Button className="mt-6" asChild>
        <Link href={href}>
          {action}
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

type ConversationListProps = {
  conversations: Conversation[];
  activeId?: string;
  className?: string;
};

function ConversationList({ conversations, activeId, className }: ConversationListProps) {
  return (
    <nav aria-label="Conversas" className={cn("overflow-hidden rounded-xl border bg-card", className)}>
      <ul className="divide-y">
        {conversations.map((conversation) => {
          const { opportunity, ultima, naoLidas } = conversation;
          const active = opportunity.id === activeId;

          return (
            <li key={opportunity.id}>
              <Link
                href={`/mensagens/${opportunity.id}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex gap-3 p-4 transition-colors hover:bg-primary-light/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
                  active && "bg-primary-light/60"
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Car className="size-5" aria-hidden="true" />
                </span>
                <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-0.5">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate", naoLidas > 0 ? "font-semibold" : "font-medium")}>
                      {vehicleName(conversation)}
                    </span>
                    {ultima && (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatMessageDate(ultima.enviadaEm)}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-muted-foreground">
                      {ultima
                        ? `${ultima.autor === "voce" ? "Você: " : ""}${ultima.texto}`
                        : "Diga olá e combine os próximos passos."}
                    </span>
                    {naoLidas > 0 && (
                      <span
                        className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground"
                        aria-label={naoLidas === 1 ? "1 mensagem não lida" : `${naoLidas} mensagens não lidas`}
                      >
                        {naoLidas}
                      </span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Conversa (/mensagens/[id]) */

export function Chat({ opportunityId }: { opportunityId: string }) {
  const isClient = useIsClient();

  if (!isClient) {
    return <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-xl bg-muted" aria-busy="true" />;
  }

  return <ChatContent opportunityId={opportunityId} />;
}

function ChatContent({ opportunityId }: { opportunityId: string }) {
  const { published, conversations, current, send } = useConversations(opportunityId);

  if (!published) {
    return (
      <div className="mx-auto max-w-3xl">
        <PublishPrompt />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[18rem_1fr]">
      {conversations.length > 0 && (
        <ConversationList
          conversations={conversations}
          activeId={opportunityId}
          className="hidden lg:block"
        />
      )}

      <div className="grid min-w-0 gap-3">
        <Button variant="ghost" size="sm" className="w-fit lg:hidden" asChild>
          <Link href="/mensagens">
            <ArrowLeft aria-hidden="true" />
            Conversas
          </Link>
        </Button>

        {current ? (
          <ChatWindow conversation={current} onSend={send} />
        ) : (
          <section className="flex flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
            <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
              <MessageCircle className="size-7" aria-hidden="true" />
            </span>
            <h1 className="text-base font-semibold">Conversa indisponível</h1>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              A conversa é liberada quando você e a outra pessoa demonstram interesse na troca.
            </p>
            <Button className="mt-6" variant="outline" asChild>
              <Link href={`/veiculos/${opportunityId}`}>Ver o veículo</Link>
            </Button>
          </section>
        )}
      </div>
    </div>
  );
}

type ChatWindowProps = {
  conversation: Conversation;
  onSend: (text: string) => void;
};

function ChatWindow({ conversation, onSend }: ChatWindowProps) {
  const { opportunity, mensagens } = conversation;
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLLIElement>(null);
  const canSend = cleanMessage(draft).length > 0;

  // Mostra sempre a mensagem mais recente.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [mensagens.length]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;
    onSend(draft);
    setDraft("");
  }

  return (
    <section
      aria-labelledby="conversa-titulo"
      className="flex h-[calc(100dvh-15rem)] min-h-96 flex-col overflow-hidden rounded-xl border bg-card lg:h-[calc(100dvh-9rem)]"
    >
      <header className="flex items-center gap-3 border-b p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Car className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 id="conversa-titulo" className="truncate font-semibold">
            {vehicleName(conversation)}{" "}
            <span className="font-normal text-muted-foreground">{opportunity.vehicle.versao}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span>
              {opportunity.vehicle.cidade} - {opportunity.vehicle.estado} · {opportunity.distanciaKm} km de você
            </span>
            <DifferenceBadge diferenca={opportunity.diferenca} />
          </div>
        </div>
        <Button variant="outline" size="sm" className="shrink-0" asChild>
          <Link href={`/veiculos/${opportunity.id}`}>Ver veículo</Link>
        </Button>
      </header>

      <p className="flex items-start gap-2 border-b bg-primary-light px-4 py-2 text-xs text-primary-hover">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Combine a vistoria em local público e nunca envie senhas, códigos ou dados de pagamento.
      </p>

      <ol
        role="log"
        aria-label="Mensagens"
        aria-live="polite"
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
      >
        {mensagens.length === 0 && (
          <li className="m-auto max-w-xs text-center text-sm text-muted-foreground">
            É um match! Diga olá e combine os próximos passos da troca.
          </li>
        )}
        {mensagens.map((message) => {
          const mine = message.autor === "voce";
          return (
            <li key={message.id} className={cn("flex max-w-[85%] flex-col gap-1", mine ? "self-end items-end" : "self-start")}>
              <span className="sr-only">{mine ? "Você disse:" : "A outra pessoa disse:"}</span>
              <p
                className={cn(
                  "rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-line",
                  mine ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted"
                )}
              >
                {message.texto}
              </p>
              <span className="text-[11px] text-muted-foreground">
                {formatMessageStamp(message.enviadaEm)}
              </span>
            </li>
          );
        })}
        <li ref={endRef} aria-hidden="true" />
      </ol>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t p-3">
        <Label htmlFor="mensagem" className="sr-only">
          Escreva uma mensagem
        </Label>
        <Input
          id="mensagem"
          value={draft}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Escreva uma mensagem"
          autoComplete="off"
          className="h-9"
        />
        <Button type="submit" size="icon-lg" disabled={!canSend} aria-label="Enviar mensagem">
          <SendHorizontal aria-hidden="true" />
        </Button>
      </form>
    </section>
  );
}

"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCheck,
  HeartHandshake,
  MessageCircle,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";

import { formatMessageStamp } from "@/components/messages/messages-data";
import {
  loadNotifications,
  markNotificationsAsRead,
  type AppNotification,
  type NotificationType,
} from "@/components/notifications/notifications-data";
import { Button } from "@/components/ui/button";
import { useStorageVersion } from "@/lib/use-storage-version";
import { cn } from "@/lib/utils";

const icons: Record<NotificationType, LucideIcon> = {
  match: HeartHandshake,
  mensagem: MessageCircle,
  interesse: Star,
  oportunidade: Sparkles,
};

export function Notifications() {
  // Recalcula sempre que algum dado salvo muda.
  const version = useStorageVersion();

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:sr-only">Notificações</h1>
        <p className="mt-1 text-sm text-muted-foreground lg:mt-0">
          Novos matches, interesses recebidos, mensagens e oportunidades de troca.
        </p>
      </header>

      {version === null ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" aria-busy="true" />
      ) : (
        <NotificationsContent />
      )}
    </div>
  );
}

function NotificationsContent() {
  const { published, notifications, read } = loadNotifications();
  const readIds = new Set(read);
  const unread = notifications.filter((item) => !readIds.has(item.id));
  const earlier = notifications.filter((item) => readIds.has(item.id));

  if (!published) {
    return (
      <EmptyState
        title="Publique seu anúncio para receber notificações"
        text="Avisaremos aqui sobre novos matches, interesses recebidos, mensagens e oportunidades de troca."
        href="/onboarding"
        action="Anunciar meu veículo"
      />
    );
  }

  if (notifications.length === 0) {
    return (
      <EmptyState
        title="Nenhuma notificação por enquanto"
        text="Quando houver novidades sobre as suas trocas, elas aparecem aqui."
        href="/explorar"
        action="Explorar veículos"
      />
    );
  }

  return (
    <>
      <NotificationGroup
        title="Novas"
        items={unread}
        empty="Você está em dia com as novidades."
        action={
          unread.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markNotificationsAsRead(unread.map((item) => item.id))}
            >
              <CheckCheck aria-hidden="true" />
              Marcar todas como lidas
            </Button>
          )
        }
      />
      {earlier.length > 0 && <NotificationGroup title="Anteriores" items={earlier} read />}
    </>
  );
}

type NotificationGroupProps = {
  title: string;
  items: AppNotification[];
  read?: boolean;
  empty?: string;
  action?: React.ReactNode;
};

function NotificationGroup({ title, items, read = false, empty, action }: NotificationGroupProps) {
  const id = `notificacoes-${title.toLowerCase()}`;

  return (
    <section aria-labelledby={id} className="grid gap-3">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        {action}
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {items.map((item) => (
            <NotificationItem key={item.id} item={item} read={read} />
          ))}
        </ul>
      )}
    </section>
  );
}

function NotificationItem({ item, read }: { item: AppNotification; read: boolean }) {
  const Icon = icons[item.tipo];

  return (
    <li>
      <Link
        href={item.href}
        onClick={() => markNotificationsAsRead([item.id])}
        className={cn(
          "flex gap-3 p-4 transition-colors hover:bg-primary-light/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset",
          !read && "bg-primary-light/30"
        )}
      >
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            read ? "bg-muted text-muted-foreground" : "bg-primary-light text-primary"
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-0.5">
          <span className={cn("break-words", read ? "font-medium" : "font-semibold")}>
            {item.titulo}
          </span>
          <span className="truncate text-sm text-muted-foreground">{item.descricao}</span>
          {item.data && (
            <span className="text-xs text-muted-foreground">{formatMessageStamp(item.data)}</span>
          )}
        </span>
        {!read && (
          <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="Não lida" />
        )}
      </Link>
    </li>
  );
}

type EmptyStateProps = { title: string; text: string; href: string; action: string };

function EmptyState({ title, text, href, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center rounded-2xl border bg-card px-6 py-10 text-center">
      <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
        <Bell className="size-7" aria-hidden="true" />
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

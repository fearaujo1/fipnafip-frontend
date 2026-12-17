"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Bell,
  Car,
  ChevronRight,
  CircleHelp,
  Database,
  FileText,
  LogOut,
  ShieldCheck,
  Trash2,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import {
  PREFERENCES_KEY,
  clearAllAppData,
  getStoredAppKeys,
  getStoredPreferences,
  notificationOptions,
  saveNotificationPreference,
} from "@/components/profile/preferences-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useStorageVersion } from "@/lib/use-storage-version";

/** O que cada chave guarda, em palavras simples. */
const storedDataLabels: Record<string, string> = {
  "fipnafip:onboarding": "Seu anúncio (só texto, sem fotos)",
  "fipnafip:interesses": "Seus interesses e recusas",
  "fipnafip:mensagens": "As mensagens que você enviou",
  "fipnafip:notificacoes": "Quais notificações você já leu",
  [PREFERENCES_KEY]: "Suas preferências de notificação",
};

export function Profile() {
  // Recalcula quando os dados salvos mudam.
  const version = useStorageVersion();

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight lg:sr-only">Meu perfil</h1>
        <p className="mt-1 text-sm text-muted-foreground lg:mt-0">
          Configurações da conta, notificações e privacidade.
        </p>
      </header>

      <AccountCard />

      {version === null ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" aria-busy="true" />
      ) : (
        <>
          <NotificationSettings />
          <DeviceData />
        </>
      )}

      <LinksCard />

      <Button variant="outline" className="w-fit" asChild>
        <Link href="/">
          <LogOut aria-hidden="true" />
          Sair
        </Link>
      </Button>
    </div>
  );
}

function AccountCard() {
  return (
    <section aria-labelledby="conta" className="rounded-xl border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
          <UserRound className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="conta" className="font-semibold">
            Sua conta
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Por segurança, seu nome, e-mail, telefone e senha ainda não ficam salvos. Eles
            chegam com a conta de verdade, quando o FIPnaFIP tiver servidor.
          </p>
        </div>
      </div>

      <ul className="mt-4 grid gap-2 border-t pt-4">
        {[
          { icon: UserRound, label: "Editar dados pessoais" },
          { icon: BadgeCheck, label: "Validar identidade" },
        ].map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-sm">
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            <Badge variant="outline">Em breve</Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NotificationSettings() {
  const preferences = getStoredPreferences();

  return (
    <section aria-labelledby="preferencias-notificacoes" className="rounded-xl border bg-card p-4">
      <h2 id="preferencias-notificacoes" className="flex items-center gap-2 font-semibold">
        <Bell className="size-5 text-primary" aria-hidden="true" />
        Notificações
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Escolha o que aparece na central de notificações. Avisos por e-mail e celular chegam
        com o servidor.
      </p>

      <fieldset className="mt-4 grid gap-4">
        <legend className="sr-only">Tipos de notificação</legend>
        {notificationOptions.map(({ tipo, label, descricao }) => (
          <div key={tipo} className="flex items-start gap-3">
            <Checkbox
              id={`notificacao-${tipo}`}
              className="mt-0.5"
              checked={preferences[tipo]}
              onCheckedChange={(checked) => saveNotificationPreference(tipo, checked === true)}
              aria-describedby={`notificacao-${tipo}-descricao`}
            />
            <div className="grid gap-0.5">
              <Label htmlFor={`notificacao-${tipo}`}>{label}</Label>
              <p id={`notificacao-${tipo}-descricao`} className="text-xs text-muted-foreground">
                {descricao}
              </p>
            </div>
          </div>
        ))}
      </fieldset>
    </section>
  );
}

function DeviceData() {
  const [confirming, setConfirming] = useState(false);
  const keys = getStoredAppKeys();
  const labels = keys.map((key) => storedDataLabels[key] ?? key);

  return (
    <section aria-labelledby="dados-dispositivo" className="rounded-xl border bg-card p-4">
      <h2 id="dados-dispositivo" className="flex items-center gap-2 font-semibold">
        <Database className="size-5 text-primary" aria-hidden="true" />
        Dados neste dispositivo
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Enquanto não há servidor, o FIPnaFIP guarda só o necessário neste navegador. Fotos e
        dados pessoais nunca ficam salvos.
      </p>

      {labels.length === 0 ? (
        <p className="mt-3 text-sm">Nenhum dado salvo neste dispositivo.</p>
      ) : (
        <>
          <ul className="mt-3 grid list-disc gap-1 pl-5 text-sm" aria-label="Dados salvos">
            {labels.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ul>
          <Button variant="destructive" className="mt-4" onClick={() => setConfirming(true)}>
            <Trash2 aria-hidden="true" />
            Apagar dados deste dispositivo
          </Button>
        </>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogTitle>Apagar dados deste dispositivo?</DialogTitle>
          <DialogDescription>
            Seu anúncio, seus matches, mensagens e preferências serão apagados deste navegador.
            Essa ação não pode ser desfeita.
          </DialogDescription>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirming(false);
                clearAllAppData();
              }}
            >
              Apagar tudo
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

const links: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/meus-veiculos", label: "Meus veículos", icon: Car },
  { href: "/privacidade", label: "Política de privacidade", icon: ShieldCheck },
  { href: "/termos", label: "Termos de uso", icon: FileText },
  { href: "/ajuda", label: "Ajuda", icon: CircleHelp },
];

function LinksCard() {
  return (
    <nav aria-label="Atalhos" className="overflow-hidden rounded-xl border bg-card">
      <ul className="divide-y">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center gap-3 p-4 text-sm transition-colors hover:bg-primary-light/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

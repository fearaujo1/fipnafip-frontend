import { notifyStorageChange } from "@/lib/storage-events";

/** Só preferências: nenhum dado pessoal (nome, e-mail, telefone) fica salvo. */
export const PREFERENCES_KEY = "fipnafip:preferencias";

/** Prefixo de todas as chaves que o app grava neste dispositivo. */
export const APP_KEY_PREFIX = "fipnafip:";

export type NotificationType = "match" | "mensagem" | "interesse" | "oportunidade";

export type NotificationPreferences = Record<NotificationType, boolean>;

export const notificationOptions: { tipo: NotificationType; label: string; descricao: string }[] = [
  { tipo: "match", label: "Novos matches", descricao: "Quando o interesse for dos dois lados." },
  { tipo: "mensagem", label: "Mensagens", descricao: "Quando chegar uma mensagem nova." },
  { tipo: "interesse", label: "Interesses recebidos", descricao: "Quando alguém tiver interesse no seu veículo." },
  { tipo: "oportunidade", label: "Novas oportunidades", descricao: "Quando surgir uma troca compatível com você." },
];

export const defaultPreferences: NotificationPreferences = {
  match: true,
  mensagem: true,
  interesse: true,
  oportunidade: true,
};

export function getStoredPreferences(): NotificationPreferences {
  if (typeof window === "undefined") return defaultPreferences;

  const raw = window.localStorage.getItem(PREFERENCES_KEY);
  if (!raw) return defaultPreferences;

  try {
    const parsed: unknown = JSON.parse(raw);
    const saved =
      typeof parsed === "object" && parsed !== null
        ? ((parsed as Record<string, unknown>).notificacoes as Record<string, unknown> | undefined)
        : undefined;

    // Só aproveita valores verdadeiro/falso dos tipos conhecidos.
    return Object.fromEntries(
      Object.entries(defaultPreferences).map(([tipo, initial]) => [
        tipo,
        typeof saved?.[tipo] === "boolean" ? saved[tipo] : initial,
      ])
    ) as NotificationPreferences;
  } catch {
    window.localStorage.removeItem(PREFERENCES_KEY);
    return defaultPreferences;
  }
}

export function saveNotificationPreference(tipo: NotificationType, enabled: boolean) {
  const next = { ...getStoredPreferences(), [tipo]: enabled };
  window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify({ notificacoes: next }));
  notifyStorageChange();
  return next;
}

/** Chaves do app salvas neste dispositivo. */
export function getStoredAppKeys() {
  const keys: string[] = [];
  for (let index = 0; index < window.localStorage.length; index++) {
    const key = window.localStorage.key(index);
    if (key?.startsWith(APP_KEY_PREFIX)) keys.push(key);
  }
  return keys;
}

/** Apaga anúncio, matches, mensagens, notificações e preferências. */
export function clearAllAppData() {
  getStoredAppKeys().forEach((key) => window.localStorage.removeItem(key));
  notifyStorageChange();
}

import {
  Car,
  Compass,
  HeartHandshake,
  House,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";

export type AppNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const appNavigation: AppNavItem[] = [
  { label: "Início", href: "/inicio", icon: House },
  { label: "Explorar", href: "/explorar", icon: Compass },
  { label: "Matches", href: "/matches", icon: HeartHandshake },
  { label: "Mensagens", href: "/mensagens", icon: MessageCircle },
  { label: "Meus veículos", href: "/meus-veiculos", icon: Car },
];

function stripTrailingSlash(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

/** Ativo na própria rota e nas sub-rotas (ex.: /matches/123). */
export function isNavItemActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  const current = stripTrailingSlash(pathname);
  const target = stripTrailingSlash(href);
  return current === target || current.startsWith(`${target}/`);
}

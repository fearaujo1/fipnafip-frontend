"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, UserRound } from "lucide-react";

import { appNavigation, isNavItemActive } from "@/components/app-shell/navigation";
import { Logo } from "@/components/layout/logo";
import {
  formatBadgeCount,
  getUnreadNotificationCount,
} from "@/components/notifications/notifications-data";
import { Button } from "@/components/ui/button";
import { useStorageVersion } from "@/lib/use-storage-version";
import { cn } from "@/lib/utils";

const extraTitles: Record<string, string> = {
  "/notificacoes": "Notificações",
  "/perfil": "Meu perfil",
  "/veiculos": "Detalhes do veículo",
};

export function getPageTitle(pathname: string | null) {
  const navItem = appNavigation.find((item) => isNavItemActive(pathname, item.href));
  if (navItem) return navItem.label;
  const extra = Object.keys(extraTitles).find((href) => isNavItemActive(pathname, href));
  return extra ? extraTitles[extra] : "";
}

export function AppTopbar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);
  const notificationsActive = isNavItemActive(pathname, "/notificacoes");
  const profileActive = isNavItemActive(pathname, "/perfil");
  // No HTML estático não há dados salvos: o selo aparece no navegador.
  const unread = useStorageVersion() === null ? 0 : getUnreadNotificationCount();

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="lg:hidden">
          <Logo href="/inicio" />
        </div>
        <p className="hidden text-lg font-semibold tracking-tight lg:block">{title}</p>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            asChild
            className={cn(notificationsActive && "bg-primary-light text-primary")}
          >
            <Link
              href="/notificacoes"
              aria-label={
                unread > 0
                  ? `Notificações: ${unread === 1 ? "1 nova" : `${unread} novas`}`
                  : "Notificações"
              }
              aria-current={notificationsActive ? "page" : undefined}
              className="relative"
            >
              <Bell className="size-5" aria-hidden="true" />
              {unread > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
                  aria-hidden="true"
                >
                  {formatBadgeCount(unread)}
                </span>
              )}
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            asChild
            className={cn(profileActive && "bg-primary-light text-primary")}
          >
            <Link
              href="/perfil"
              aria-label="Meu perfil"
              aria-current={profileActive ? "page" : undefined}
            >
              <UserRound className="size-5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

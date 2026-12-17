import type { Metadata } from "next";

import { Notifications } from "@/components/notifications/notifications";

export const metadata: Metadata = { title: "Notificações | FIPnaFIP" };

export default function NotificacoesPage() {
  return <Notifications />;
}

import type { Metadata } from "next";
import { Bell } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";

export const metadata: Metadata = { title: "Notificações | FIPnaFIP" };

export default function NotificacoesPage() {
  return (
    <ComingSoon
      title="Notificações"
      icon={Bell}
      description="Avisaremos aqui sobre novos matches, interesses recebidos e mensagens."
    />
  );
}

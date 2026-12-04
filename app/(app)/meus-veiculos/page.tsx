import type { Metadata } from "next";
import { Car } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";

export const metadata: Metadata = { title: "Meus veículos | FIPnaFIP" };

export default function MeusVeiculosPage() {
  return (
    <ComingSoon
      title="Meus veículos"
      icon={Car}
      description="Gerencie os veículos que você anunciou para troca."
    />
  );
}

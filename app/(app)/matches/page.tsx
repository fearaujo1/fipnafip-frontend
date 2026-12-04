import type { Metadata } from "next";
import { HeartHandshake } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";

export const metadata: Metadata = { title: "Matches | FIPnaFIP" };

export default function MatchesPage() {
  return (
    <ComingSoon
      title="Matches"
      icon={HeartHandshake}
      description="Veja as oportunidades de troca compatíveis com o seu veículo e com o que você procura."
    />
  );
}

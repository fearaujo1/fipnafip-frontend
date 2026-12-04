import type { Metadata } from "next";
import { Compass } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";

export const metadata: Metadata = { title: "Explorar | FIPnaFIP" };

export default function ExplorarPage() {
  return (
    <ComingSoon
      title="Explorar"
      icon={Compass}
      description="Busque veículos anunciados perto de você e filtre por modelo, valor FIPE e distância."
    />
  );
}

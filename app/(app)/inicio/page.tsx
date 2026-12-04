import type { Metadata } from "next";
import { House } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";

export const metadata: Metadata = { title: "Início | FIPnaFIP" };

export default function InicioPage() {
  return (
    <ComingSoon
      title="Início"
      icon={House}
      description="Aqui você verá o resumo do seu anúncio, novos matches e mensagens."
    />
  );
}

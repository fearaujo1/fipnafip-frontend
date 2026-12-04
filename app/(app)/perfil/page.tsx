import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Meu perfil | FIPnaFIP" };

export default function PerfilPage() {
  return (
    <ComingSoon
      title="Meu perfil"
      icon={UserRound}
      description="Edite seus dados, preferências de troca e configurações da conta."
    >
      <Button variant="outline" asChild>
        <Link href="/">
          <LogOut aria-hidden="true" />
          Sair
        </Link>
      </Button>
    </ComingSoon>
  );
}

import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";

import { ComingSoon } from "@/components/app-shell/coming-soon";

export const metadata: Metadata = { title: "Mensagens | FIPnaFIP" };

export default function MensagensPage() {
  return (
    <ComingSoon
      title="Mensagens"
      icon={MessageCircle}
      description="As conversas são liberadas quando os dois proprietários demonstram interesse."
    />
  );
}

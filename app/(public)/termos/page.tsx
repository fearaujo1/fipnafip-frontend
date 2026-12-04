import type { Metadata } from "next";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Termos de Uso | FIPnaFIP",
};

export default function TermosPage() {
  return (
    <InfoPage title="Termos de Uso">
      <p>
        Esta página está em elaboração. O FIPnaFIP ainda é um protótipo, e os
        Termos de Uso serão publicados aqui antes do lançamento.
      </p>
    </InfoPage>
  );
}

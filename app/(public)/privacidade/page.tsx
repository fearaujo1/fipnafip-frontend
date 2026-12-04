import type { Metadata } from "next";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Política de Privacidade | FIPnaFIP",
};

export default function PrivacidadePage() {
  return (
    <InfoPage title="Política de Privacidade">
      <p>
        Esta página está em elaboração. O FIPnaFIP ainda é um protótipo, e a
        Política de Privacidade será publicada aqui antes do lançamento.
      </p>
    </InfoPage>
  );
}

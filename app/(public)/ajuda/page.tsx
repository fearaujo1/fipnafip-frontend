import type { Metadata } from "next";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Ajuda | FIPnaFIP",
};

const questions = [
  {
    question: "Como funciona a troca?",
    answer:
      "Você cadastra seu veículo e informa quais aceitaria. A proposta é avisar quando houver interesse dos dois lados.",
  },
  {
    question: "A FIPE define o valor da troca?",
    answer:
      "Não. A FIPE é apenas uma referência. O valor final é negociado entre os proprietários.",
  },
  {
    question: "Posso continuar o cadastro depois?",
    answer:
      "Sim. Os textos ficam salvos neste navegador. As fotos precisam ser adicionadas novamente se a página for recarregada.",
  },
];

export default function AjudaPage() {
  return (
    <InfoPage title="Ajuda">
      {questions.map((item) => (
        <section key={item.question}>
          <h2 className="font-semibold text-foreground">{item.question}</h2>
          <p className="mt-1">{item.answer}</p>
        </section>
      ))}
    </InfoPage>
  );
}

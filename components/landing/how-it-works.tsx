import {
  BellRing,
  CarFront,
  ListChecks,
  MessagesSquare,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: CarFront,
    title: "Cadastre seu veículo",
    description:
      "Adicione fotos, informações, valor e estado de conservação.",
  },
  {
    number: "02",
    icon: ListChecks,
    title: "Defina o que procura",
    description:
      "Escolha modelos, anos, valores e condições que aceitaria.",
  },
  {
    number: "03",
    icon: BellRing,
    title: "Receba oportunidades",
    description:
      "O sistema identifica proprietários com interesses compatíveis.",
  },
  {
    number: "04",
    icon: MessagesSquare,
    title: "Dê match e negocie",
    description:
      "Quando o interesse for mútuo, o chat será liberado.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="scroll-mt-20 border-y border-border bg-card px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <span className="text-sm font-semibold text-primary">
            Como funciona
          </span>

          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Da garagem ao match em quatro etapas
          </h2>

          <p className="mt-3 text-muted-foreground">
            Você informa o que possui e o que procura. O FIPnaFIP cuida
            de encontrar as oportunidades.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="rounded-xl border border-border bg-background p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                    <Icon className="size-5" />
                  </span>

                  <span className="text-sm font-bold text-primary/40">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 font-semibold">{step.title}</h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
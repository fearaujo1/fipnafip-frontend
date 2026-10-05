import {
  Calculator,
  MapPinned,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const differentials = [
  {
    icon: Repeat2,
    title: "Foco em trocas",
    description:
      "Uma plataforma criada para permutas, não apenas anúncios de venda.",
  },
  {
    icon: Users,
    title: "Interesse recíproco",
    description:
      "O match acontece quando os dois proprietários demonstram interesse.",
  },
  {
    icon: MapPinned,
    title: "Proximidade",
    description:
      "Encontre oportunidades dentro da distância que você definir.",
  },
  {
    icon: Calculator,
    title: "Diferença estimada",
    description:
      "Compare valores e visualize uma estimativa da volta em dinheiro.",
  },
  {
    icon: Sparkles,
    title: "Compatibilidade",
    description:
      "Cada oportunidade recebe uma pontuação baseada nas preferências.",
  },
  {
    icon: ShieldCheck,
    title: "Negociação protegida",
    description:
      "Dados de contato são liberados somente após o interesse mútuo.",
  },
];

export function DifferentialsSection() {
  return (
    <section
      id="diferenciais"
      className="scroll-mt-20 px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold text-primary">
            Diferenciais
          </span>

          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Mais do que uma lista de anúncios
          </h2>

          <p className="mt-3 text-muted-foreground">
            O sistema analisa os dois lados da negociação antes de
            recomendar uma troca.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {differentials.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-xl border border-border bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                  <Icon className="size-5" />
                </span>

                <h3 className="mt-4 font-semibold">{item.title}</h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
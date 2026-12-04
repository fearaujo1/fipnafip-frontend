import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type InfoPageProps = {
  title: string;
  children: ReactNode;
};

export function InfoPage({ title, children }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>

      <div className="mt-6 grid gap-4 leading-7 text-muted-foreground">
        {children}
      </div>

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" />
        Voltar para a página inicial
      </Link>
    </div>
  );
}

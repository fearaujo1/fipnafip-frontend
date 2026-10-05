import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { Separator } from "@/components/ui/separator";

const links = [
  { label: "Como funciona", href: "/#como-funciona" },
  { label: "Segurança", href: "/#seguranca" },
  { label: "Termos de uso", href: "/termos" },
  { label: "Privacidade", href: "/privacidade" },
  { label: "Ajuda", href: "/ajuda" },
];

export function PublicFooter() {
  return (
    <footer className="bg-card">
      <Separator />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Logo />

            <p className="mt-3 text-sm text-muted-foreground">
              Encontre a troca certa para o seu veículo.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Separator className="my-6" />

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} FIPnaFIP. Todos os direitos
          reservados. O FIPnaFIP não possui vínculo oficial com a
          Fundação Instituto de Pesquisas Econômicas.
        </p>
      </div>
    </footer>
  );
}
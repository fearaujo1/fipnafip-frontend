import type { LucideIcon } from "lucide-react";

type ComingSoonProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  children?: React.ReactNode;
};

/** Estado provisório das telas internas que ainda serão implementadas. */
export function ComingSoon({ title, description, icon: Icon, children }: ComingSoonProps) {
  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold tracking-tight lg:sr-only">{title}</h1>
      <div className="flex flex-col items-center rounded-2xl border border-dashed bg-background px-6 py-12 text-center">
        <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-light text-primary">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <p className="text-base font-semibold">Em breve</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}

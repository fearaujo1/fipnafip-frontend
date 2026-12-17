import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { VehicleDetails } from "@/components/vehicle-details/vehicle-details";
import { getOpportunity } from "@/components/vehicle-details/vehicle-details-data";
import { mockOpportunities } from "@/lib/mock/opportunities";

// Exportação estática: só existem as páginas geradas no build.
export const dynamicParams = false;

export function generateStaticParams() {
  return mockOpportunities.map(({ id }) => ({ id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/veiculos/[id]">): Promise<Metadata> {
  const opportunity = getOpportunity((await params).id);
  if (!opportunity) return { title: "Veículo não encontrado | FIPnaFIP" };

  const { marca, modelo } = opportunity.vehicle;
  return { title: `${marca} ${modelo} | FIPnaFIP` };
}

export default async function VeiculoPage({ params }: PageProps<"/veiculos/[id]">) {
  const opportunity = getOpportunity((await params).id);
  if (!opportunity) notFound();

  return <VehicleDetails opportunity={opportunity} />;
}

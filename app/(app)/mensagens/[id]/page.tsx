import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Chat } from "@/components/messages/messages";
import { getOpportunity } from "@/components/vehicle-details/vehicle-details-data";
import { mockOpportunities } from "@/lib/mock/opportunities";

// Exportação estática: qualquer oportunidade pode virar um match, então
// todas ganham uma página; o match em si é conferido no navegador.
export const dynamicParams = false;

export function generateStaticParams() {
  return mockOpportunities.map(({ id }) => ({ id }));
}

export const metadata: Metadata = { title: "Conversa | FIPnaFIP" };

export default async function ConversaPage({ params }: PageProps<"/mensagens/[id]">) {
  const { id } = await params;
  if (!getOpportunity(id)) notFound();

  return <Chat opportunityId={id} />;
}

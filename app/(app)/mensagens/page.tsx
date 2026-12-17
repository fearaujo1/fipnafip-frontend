import type { Metadata } from "next";

import { Messages } from "@/components/messages/messages";

export const metadata: Metadata = { title: "Mensagens | FIPnaFIP" };

export default function MensagensPage() {
  return <Messages />;
}

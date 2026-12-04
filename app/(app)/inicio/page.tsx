import type { Metadata } from "next";

import { Dashboard } from "@/components/dashboard/dashboard";

export const metadata: Metadata = { title: "Início | FIPnaFIP" };

export default function InicioPage() {
  return <Dashboard />;
}

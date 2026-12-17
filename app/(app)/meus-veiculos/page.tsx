import type { Metadata } from "next";

import { MyVehicles } from "@/components/my-vehicles/my-vehicles";

export const metadata: Metadata = { title: "Meus veículos | FIPnaFIP" };

export default function MeusVeiculosPage() {
  return <MyVehicles />;
}

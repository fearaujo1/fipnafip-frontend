import type { Metadata } from "next";

import { Profile } from "@/components/profile/profile";

export const metadata: Metadata = { title: "Meu perfil | FIPnaFIP" };

export default function PerfilPage() {
  return <Profile />;
}

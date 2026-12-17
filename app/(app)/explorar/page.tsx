import type { Metadata } from "next";

import { Explore } from "@/components/explore/explore";

export const metadata: Metadata = { title: "Explorar | FIPnaFIP" };

export default function ExplorarPage() {
  return <Explore />;
}

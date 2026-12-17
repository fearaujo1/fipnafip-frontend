import type { Metadata } from "next";

import { Matches } from "@/components/matches/matches";

export const metadata: Metadata = { title: "Matches | FIPnaFIP" };

export default function MatchesPage() {
  return <Matches />;
}

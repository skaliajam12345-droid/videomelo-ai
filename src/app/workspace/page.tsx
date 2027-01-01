import type { Metadata } from "next";
import Workspace from "@/components/Workspace";

export const metadata: Metadata = {
  title: "AI Movie Maker Workspace — VideoMelo AI",
  description: "Plan a full AI movie scene by scene: story breakdown, character library, canvas, timeline and real AI generation with quote-first credits.",
  alternates: { canonical: "/workspace" },
};

export default function Page() {
  return <Workspace />;
}

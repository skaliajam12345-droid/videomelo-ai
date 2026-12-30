import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Slideshow Video Generator — VideoMelo AI",
  description: "Turn a topic into a captioned 5-scene animated slideshow video, free in your browser. No credits, no watermark, no signup. For full AI motion video, use Studio.",
  alternates: { canonical: "/free-generator" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "About Us — VideoMelo AI",
  description: "About VideoMelo AI: who operates the service, what the free editor, slideshow generator and Studio generation do, and how credits and refunds work.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return <LegalPage slug="about" title="About Us" fallback={`## Who we are
VideoMelo AI is a mobile-first AI video platform operated by VideoMelo AI, an independent creator-developer service. It is built for creators who work from a phone and a small budget: one place where an idea can become a finished Short, kids' song, story or product promo without jumping between five different websites.
## What VideoMelo does
Studio generates real AI motion video from text or from an image you supply. The free AI Video Editor trims, speeds, captions and exports video in your browser with no watermark. The free slideshow generator turns a topic into five captioned, animated scenes, also rendered in your browser. Formats cover vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, and square 1:1 for social feeds.
## How credits work
Every account starts with 50 free credits plus a 10-credit daily reward. The editor and slideshow generator need no credits. Studio shows the exact credit cost before you confirm, charges only after you approve, and refunds credits automatically if a generation fails. There are no unlimited-free promises: generation costs real computing power, and we would rather say so plainly than hide a watermark or paywall after your first clip.
## How the service runs
The site is hosted on Vercel, account data is stored with Supabase, and Studio generation is rendered through our generation provider, Shotstack. Our creator guides explain how generation works, how to write prompts, and how to publish responsibly.
## Contact
Questions, feedback and support requests are welcome at skaliajam12345@gmail.com or through the contact page. Effective date: 30 December 2026.`} />;
}

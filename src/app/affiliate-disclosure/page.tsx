import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "Affiliate Disclosure — VideoMelo AI",
  description: "VideoMelo AI affiliate disclosure: some links earn a commission at no extra cost to you, sponsored content is labelled, and recommendations stay honest.",
  alternates: { canonical: "/affiliate-disclosure" },
};

export default function Page() {
  return <LegalPage slug="affiliate-disclosure" title="Affiliate Disclosure" fallback={`## Affiliate links
Some links on VideoMelo AI are affiliate links. If you buy through one, VideoMelo AI may earn a commission at no extra cost to you. Effective date: 30 December 2026. Operator: VideoMelo AI.
## How we choose what to list
We list creator tools we believe are genuinely useful, and we describe free limits, watermarks and licence restrictions honestly where we know them. A commission never changes the price you pay, and it does not buy a positive description.
## Sponsored content
Paid placements and sponsored content are labelled Sponsored where they appear. Advertising served through Google AdSense, if enabled, is separate from affiliate links and is governed by the privacy and cookie policies.
## Questions
Questions about a link or a listing: skaliajam12345@gmail.com.`} />;
}

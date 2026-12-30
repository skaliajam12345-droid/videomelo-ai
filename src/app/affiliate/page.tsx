import type { Metadata } from "next";
import {AffiliateMarketplace,SponsoredSlot} from "@/components/monetization"; import AdSlot from "@/components/AdSlot";
export const metadata: Metadata = {
  title: "Creator Tools — VideoMelo AI",
  description: "Creator tools we recommend, with honest notes on free limits and licences. Some links are affiliate links; see the affiliate disclosure.",
  alternates: { canonical: "/affiliate" },
  robots: { index: false, follow: true },
};
export default function Page(){return <main className="wrap"><h1 className="h1">Affiliate Marketplace</h1>
<div className="mt-6"><AffiliateMarketplace/></div><SponsoredSlot/>
<div className="mt-8"><AdSlot placement="affiliate" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT}/></div></main>}

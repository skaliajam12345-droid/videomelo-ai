import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "Terms of Service — VideoMelo AI",
  description: "VideoMelo AI terms of service: acceptable use, credits and pricing, AI-generated content responsibilities, availability and refunds.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return <LegalPage slug="terms" title="Terms of Service" fallback={`## Agreement and operator
By using VideoMelo AI, operated by VideoMelo AI, you agree to these terms. Effective date: 30 December 2026. If you do not agree, do not use the service.
## Acceptable use
Use the service lawfully and take responsibility for the content you create and publish. Do not create illegal, deceptive or infringing content, impersonate others, or re-upload other people's videos as your own. Abuse may lead to suspension or closure of your account.
## Credits and paid plans
Credits are a prepaid balance for Studio generation. The exact credit cost is shown before you confirm each generation, credits are charged only after you approve, and failed generations are refunded. Credits have no cash value, and free or reward credits are not refundable for cash. Paid plans and credit packs activate only after verified payment. The editor and slideshow generator are free and need no credits.
## AI-generated content
AI results can contain visual errors and may occasionally resemble existing styles or characters. Check every clip before publishing, follow your platform's rules on disclosing AI-generated content, and make sure any music, images or text you add are yours to use. You are responsible for the licences of content you publish.
## Availability and liability
The service is provided as available; generation providers can have outages or queues beyond our control. If a paid generation fails and credits were charged, those credits are refunded as described in the refund policy. To the extent permitted by law, our liability is limited to the amount you paid for the affected service.
## Contact
Questions about these terms: skaliajam12345@gmail.com.`} />;
}

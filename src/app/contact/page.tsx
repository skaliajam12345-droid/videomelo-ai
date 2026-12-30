import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "Contact — VideoMelo AI",
  description: "Contact VideoMelo AI for account and credit help, billing questions, privacy and data requests, feedback and partnerships. Email and what to include.",
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return <LegalPage slug="contact" title="Contact" fallback={`## How to reach us
Email: skaliajam12345@gmail.com. We read every message and reply as soon as we can. For the fastest help, write from the email address on your VideoMelo account and describe what you were doing when the problem happened.
## Account and credit help
If credits were charged for a generation that failed, tell us the date and what you generated. Failed generations are refunded, and we will check your balance and correct it.
## Billing questions
Paid memberships and credit packs activate only after verified payment. Report billing errors, duplicate payments or plans that did not activate within 14 days of the charge, as described in the refund policy.
## Privacy and data requests
You can ask what data we hold about your account, request a correction, or request deletion of your account and saved projects at any time. See the privacy policy for what we collect and why.
## Feedback and partnerships
Feature requests, creator-tool partnerships and sponsorship enquiries are welcome at the same address. Effective date: 30 December 2026. Operator: VideoMelo AI.`} />;
}

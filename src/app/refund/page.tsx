import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "Refund Policy — VideoMelo AI",
  description: "VideoMelo AI refund policy: automatic credit refunds for failed generations, how to report billing errors within 14 days, timelines, and what is not refundable.",
  alternates: { canonical: "/refund" },
};

export default function Page() {
  return <LegalPage slug="refund" title="Refund Policy" fallback={`## Failed generations
If a Studio generation fails and credits were charged, those credits are refunded to your balance automatically. You are never charged for a video that did not generate. If you believe a failed generation was not refunded, email skaliajam12345@gmail.com with your account email and the date, and we will check and correct your balance.
## Billing errors
Paid memberships and credit packs activate only after server-verified payment. If you believe you were charged in error — a duplicate payment, a wrong amount, or a plan that did not activate — contact us within 14 days of the charge with your account email and payment details.
## Process and timeline
We acknowledge refund and billing requests by email, investigate the transaction record, and confirm the outcome. Approved billing refunds are returned through the original payment method where the payment provider allows it; provider processing times vary and are outside our control, but we will tell you when the refund has been issued from our side. Credit-balance corrections are applied directly to your account once verified.
## What is not refundable
Free signup credits, daily reward credits and other promotional credits have no cash value and are never refundable for cash. Credits already spent on successful generations cannot be refunded, because the generation cost has been incurred. Effective date: 30 December 2026. Operator: VideoMelo AI.`} />;
}

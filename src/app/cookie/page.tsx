import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "Cookie Policy — VideoMelo AI",
  description: "VideoMelo AI cookie policy: essential, analytics and advertising cookies, a table of what each type does, and how to control them in your browser.",
  alternates: { canonical: "/cookie" },
};

export default function Page() {
  return <LegalPage slug="cookie" title="Cookie Policy" fallback={`## What cookies we use
VideoMelo AI, operated by VideoMelo AI, uses cookies and local storage as described below. Effective date: 30 December 2026.
## Cookie table
| Type | Purpose | When it loads
| Essential | Keeps you signed in, protects your account, remembers your consent choice | Always, required for the service
| Analytics | Helps us understand which pages and tools creators use (Vercel Analytics, Google Analytics) | When analytics is enabled
| Advertising | Serves and measures ads through Google AdSense and its partners | Only after AdSense approval, configuration, and your consent where required
## Your choices
The consent banner lets you accept or decline advertising cookies; essential cookies cannot be switched off because the service cannot sign you in without them. You can also clear or block cookies in your browser settings at any time, and control ad personalisation in your Google account settings. Blocking essential cookies will sign you out and may break account features.
## Contact
Questions about cookies or privacy: skaliajam12345@gmail.com. See also the privacy policy.`} />;
}

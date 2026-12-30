import type { Metadata } from "next";
import { LegalPage } from "@/components/monetization";

export const metadata: Metadata = {
  title: "Privacy Policy — VideoMelo AI",
  description: "VideoMelo AI privacy policy: what data we collect, the processors we use (Supabase, Vercel, Shotstack, Google Analytics and AdSense), cookies, and your rights.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return <LegalPage slug="privacy" title="Privacy Policy" fallback={`## Who operates this service
VideoMelo AI is operated by VideoMelo AI, an independent creator-developer service. This policy explains what personal data we collect, why, who processes it for us, and the choices you have. Effective date: 30 December 2026.
## What we collect
We collect only the data needed to run your account: your email address, credit balance, transaction records, and the projects you save. When you generate in Studio, your prompt and any image you submit for image-to-video are sent to our generation provider so the clip can be rendered, and the result is stored so you can find it in your account. The free editor and slideshow generator run in your browser; video files you edit there are not uploaded to our servers.
## Processors we use
Supabase stores account data and saved projects. Vercel hosts the website and provides privacy-friendly usage analytics. Shotstack renders Studio generations. Google Analytics may measure page usage, and Google AdSense may serve and measure advertising if ads are enabled after approval and configuration. Each processor handles data under its own privacy terms for the purpose described here.
## Cookies and advertising
Essential cookies and local storage keep you signed in and remember your consent choices. Advertising cookies load only after AdSense approval, configuration, and your consent where required; Google and its partners may then use cookies to serve and measure ads, and you can control ad personalisation in your Google account settings. We never ask users to click ads, and we do not sell personal data.
## Your rights
You may request access to, correction of, or deletion of your personal data at any time by emailing skaliajam12345@gmail.com. Deleting your account removes your saved projects and credit balance, so export anything you want to keep first. We will confirm when a deletion request is completed.`} />;
}

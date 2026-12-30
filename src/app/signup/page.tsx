import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Create Free Account — VideoMelo AI",
  description: "Create a free VideoMelo AI account and get 50 free signup credits plus a 10-credit daily reward for Studio generation.",
  robots: { index: false, follow: false },
};

export default function Page() { return <AuthForm mode="signup" />; }

import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Login — VideoMelo AI",
  description: "Sign in to your VideoMelo AI account to use Studio generation, your credits and saved projects.",
  robots: { index: false, follow: false },
};

export default function Page() { return <AuthForm mode="login" />; }

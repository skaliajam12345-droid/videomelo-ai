import type { MetadataRoute } from "next";

const BASE = "https://videomelo-ai.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/free-generator", priority: 0.9, changeFrequency: "weekly" },
    { path: "/pricing", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guides", priority: 0.8, changeFrequency: "weekly" },
    { path: "/guides/how-ai-video-generator-works", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/ai-video-prompt-guide", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/slideshow-video-guide", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/faq", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/shorts-hook-first-two-seconds", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/kids-learning-video-guide", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/ai-video-credits-and-free-limits", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/image-to-video-guide", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/captions-and-on-screen-text", priority: 0.7, changeFrequency: "monthly" },
    { path: "/guides/publish-checklist-copyright-ai-disclosure", priority: 0.7, changeFrequency: "monthly" },
    { path: "/about", priority: 0.5, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.4, changeFrequency: "monthly" },
    { path: "/privacy", priority: 0.3, changeFrequency: "monthly" },
    { path: "/terms", priority: 0.3, changeFrequency: "monthly" },
    { path: "/refund", priority: 0.3, changeFrequency: "monthly" },
    { path: "/cookie", priority: 0.3, changeFrequency: "monthly" },
    { path: "/affiliate-disclosure", priority: 0.3, changeFrequency: "monthly" },
  ];
  return pages.map((p) => ({
    url: `${BASE}${p.path}`,
    lastModified: new Date(),
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}

import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api/",
        "/dashboard",
        "/my-videos",
        "/settings",
        "/wallet",
        "/referrals",
      ],
    },
    sitemap: "https://videomelo-ai.vercel.app/sitemap.xml",
  };
}

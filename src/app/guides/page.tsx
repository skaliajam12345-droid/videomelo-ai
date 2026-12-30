import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "./guide-data";

export const metadata: Metadata = {
  title: "Creator Guides — VideoMelo AI",
  description:
    "Free guides for AI video creators: how AI video generation works, how to write prompts that produce usable clips, how to make slideshow videos without credits, and answers to common questions.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  return (
    <main className="wrap max-w-4xl">
      <h1 className="h1">Creator Guides</h1>
      <p className="muted mt-4 leading-relaxed">
        Practical, honest guides to making videos with VideoMelo AI — what the
        tools can and cannot do, how to write prompts that work, and how to
        publish videos people finish watching. No hype, no fake promises:
        generation costs credits and is quoted before you confirm, while the
        editor and slideshow generator are free in your browser.
      </p>
      <div className="grid gap-5 mt-10">
        {GUIDES.map((g) => (
          <article key={g.slug} className="border border-white/10 rounded-2xl p-6">
            <h2 className="text-xl font-bold text-white">
              <Link className="hover:underline" href={`/guides/${g.slug}`}>
                {g.title}
              </Link>
            </h2>
            <p className="muted mt-2 leading-relaxed">{g.description}</p>
            <p className="text-xs text-slate-500 mt-2">By {g.author} · Published {g.published} · Updated {g.updated}</p>
            <Link
              className="inline-block mt-4 text-fuchsia-400 font-semibold hover:underline"
              href={`/guides/${g.slug}`}
            >
              Read the guide →
            </Link>
          </article>
        ))}
      </div>
      <p className="muted mt-10 leading-relaxed">
        New here? Start with{" "}
        <Link className="underline" href="/guides/how-ai-video-generator-works">
          how an AI video generator works
        </Link>
        , make your first video free with the{" "}
        <Link className="underline" href="/free-generator">
          slideshow generator
        </Link>
        , then try{" "}
        <Link className="underline" href="/studio">
          Studio
        </Link>{" "}
        with your 50 free signup credits.
      </p>
    </main>
  );
}

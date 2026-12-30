import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "../guide-data";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} — VideoMelo AI`,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: `${guide.title} — VideoMelo AI`,
      description: guide.description,
      url: `https://videomelo-ai.vercel.app/guides/${guide.slug}`,
      type: "article",
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  return (
    <main className="wrap max-w-3xl">
      <p className="text-sm text-slate-400">
        <Link className="hover:underline" href="/guides">
          ← Creator Guides
        </Link>
      </p>
      <h1 className="h1 mt-4">{guide.title}</h1>
      <p className="text-sm text-slate-400 mt-3">By {guide.author} · Published {guide.published} · Updated {guide.updated}</p>
      <p className="muted mt-5 leading-relaxed">{guide.intro}</p>

      {guide.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="text-2xl font-bold text-white">{section.heading}</h2>
          {section.paragraphs.map((p, i) => (
            <p key={i} className="muted mt-4 leading-relaxed">
              {p}
            </p>
          ))}
          {section.bullets && (
            <ul className="list-disc pl-6 mt-4 space-y-2 text-slate-300 leading-relaxed">
              {section.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <nav aria-label="Related" className="mt-12 border-t border-white/10 pt-6">
        <p className="font-bold text-white">Keep going</p>
        <ul className="mt-3 space-y-2">
          {guide.related.map((r) => (
            <li key={r.href + r.label}>
              <Link className="text-fuchsia-400 hover:underline" href={r.href}>
                {r.label} →
              </Link>
            </li>
          ))}
          <li>
            <Link className="text-fuchsia-400 hover:underline" href="/guides">
              All creator guides →
            </Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}

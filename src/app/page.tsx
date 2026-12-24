import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import { SponsoredSlot } from "@/components/monetization";

const tools = [
  { icon: "🎬", title: "Text to Video", desc: "Describe a scene in words and generate a real AI video in Studio. You see the credit cost first — nothing is charged until you confirm.", href: "/studio", cta: "Open Studio" },
  { icon: "🖼️", title: "Image to Video", desc: "Start from an image and describe the motion you want, so your characters and style stay consistent from clip to clip.", href: "/studio", cta: "Animate an image" },
  { icon: "✂️", title: "AI Video Editor", desc: "Trim, change speed, add big text and AI captions, then export — free, no watermark, and your video file is not uploaded.", href: "/editor", cta: "Edit free" },
  { icon: "🧸", title: "AI Cartoon Generator", desc: "Kids songs, rhymes, animal stories and cartoon scenes in bright, friendly styles made for young viewers.", href: "/studio", cta: "Create a cartoon" },
  { icon: "📐", title: "Every Format", desc: "Vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, square 1:1 for feeds — one idea, every platform.", href: "/studio", cta: "Pick a format" },
  { icon: "🎙️", title: "Creator Tools", desc: "Hand-picked partner tools for voiceover and more, so you can finish a full video without hunting across the internet.", href: "/affiliate", cta: "See tools" },
];

const useCases = [
  ["📱", "Shorts & Reels", "Hook-first vertical clips for YouTube Shorts, TikTok and Instagram — rankings, funny animals, satisfying loops."],
  ["🎵", "Kids Songs & Rhymes", "Colourful cartoon scenes for nursery rhymes, counting songs and learning videos children love to repeat."],
  ["🎥", "Stories & Short Films", "Build a longer story scene by scene with the same characters, then join and caption it in the Editor."],
  ["🛍️", "Ads & Product Videos", "Turn a product photo or a simple idea into a moving promo for your shop, page or channel."],
];

const steps = [
  ["Write or upload", "Type a prompt describing your scene, or start from an image in Studio."],
  ["Choose format", "Pick duration and aspect ratio — 9:16, 16:9 or 1:1."],
  ["Confirm the cost", "See the exact credit cost first. Credits are only charged after you confirm, and failed generations are refunded."],
  ["Edit & publish", "Polish it free in the AI Editor — trim, text, captions — then upload anywhere."],
];

const faqs: [string, string][] = [
  ["Is generation real?", "Yes — Studio generates real AI video (PixVerse V6). You see the credit cost first and confirm before anything is charged. The AI Editor is free and needs no credits."],
  ["How many free credits do I get?", "50 credits when you sign up, plus a 10-credit daily reward. Failed generations are refunded automatically."],
  ["Is the AI Editor really free?", "Yes. Trim, speed, text, AI captions and export run in your browser, with no watermark and no credits. Your video file is not uploaded — editing and export happen in your browser."],
  ["What sizes can I make?", "Vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, and square 1:1 for social feeds."],
  ["Can I use the videos on my channel?", "Creators use VideoMelo for Shorts, kids content, stories and promos. Usage rights depend on the generation provider's terms, so check those and your platform's AI-content disclosure rules when you upload."],
  ["What if a generation fails?", "Your credits are refunded. You are never charged for a video that did not generate."],
];

export default function Home() {
  return (
    <main className="wrap">
      {/* Hero */}
      <section className="relative text-center pt-14 pb-10 overflow-hidden">
        <div aria-hidden className="hero-glow" />
        <p className="relative inline-block text-xs sm:text-sm font-bold tracking-wide text-fuchsia-200 border border-fuchsia-400/30 bg-fuchsia-500/10 rounded-full px-4 py-1.5">
          ✨ AI VIDEO STUDIO · FREE TO START
        </p>
        <h1 className="h1 mt-5 relative">
          Turn Your Ideas Into <span className="grad">Amazing AI Videos</span>
        </h1>
        <p className="muted max-w-2xl mx-auto mt-5 text-base sm:text-lg relative">
          Generate real AI video from text and images, then edit it free with no watermark.
          Made for Shorts, kids songs, stories and promos — on any phone, in minutes.
        </p>
        <div className="flex gap-3 justify-center mt-8 flex-wrap relative">
          <Link className="btn px-7! py-3! text-base shadow-lg shadow-violet-600/30" href="/studio">▶ Start Creating Free</Link>
          <Link className="btn-ghost px-6! py-3! text-base" href="/editor">✂️ Try Free Editor</Link>
        </div>
        <p className="text-xs text-amber-200 mt-4 relative">50 free signup credits · +10 credits every day · No card needed to start</p>

        {/* Example prompt preview */}
        <div className="relative max-w-2xl mx-auto mt-10 text-left card p-0! overflow-hidden shadow-2xl shadow-black/40">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-white/5">
            <span className="w-3 h-3 rounded-full bg-rose-400/80" /><span className="w-3 h-3 rounded-full bg-amber-300/80" /><span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            <span className="ml-2 text-xs text-slate-400 font-semibold">VideoMelo Studio</span>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs font-bold text-fuchsia-300 tracking-wide">EXAMPLE PROMPT</p>
            <p className="mt-2 text-slate-100">“A cute baby elephant splashing in a pond at sunrise, rainbow in the sky, Pixar-style 3D cartoon, vertical video”</p>
            <div className="flex flex-wrap gap-2 mt-4 text-xs">
              {["9:16 Vertical", "5 seconds", "Cartoon style", "Cost shown before you confirm"].map((chip) => (
                <span key={chip} className="border border-white/15 bg-white/5 rounded-full px-3 py-1 text-slate-300">{chip}</span>
              ))}
            </div>
            <Link href="/studio" className="btn mt-5 w-full text-center">Generate a video like this →</Link>
          </div>
        </div>

        {/* Honest stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto mt-8 relative">
          {[["50", "free signup credits"], ["+10", "credits every day"], ["3", "video formats"], ["0", "watermark in Editor"]].map(([n, l]) => (
            <div key={l} className="card py-4!">
              <p className="text-2xl font-black grad">{n}</p>
              <p className="text-xs muted mt-1">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section id="features" className="pt-6">
        <p className="text-center text-xs font-bold tracking-widest text-fuchsia-300">EVERYTHING IN ONE PLACE</p>
        <h2 className="h2 mt-2! text-center">Tools creators actually use</h2>
        <p className="muted text-center max-w-xl mx-auto -mt-1 mb-6">Generate, animate and edit without jumping between five different websites.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((t) => (
            <div className="card card-hover flex flex-col" key={t.title}>
              <p className="text-3xl inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 border border-white/10" aria-hidden>{t.icon}</p>
              <h3 className="font-bold text-lg mt-3">{t.title}</h3>
              <p className="muted text-sm mt-2 flex-1">{t.desc}</p>
              <Link href={t.href} className="mt-4 font-bold text-sm text-fuchsia-300 hover:text-fuchsia-200">{t.cta} →</Link>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="pt-10">
        <p className="text-center text-xs font-bold tracking-widest text-fuchsia-300">MADE FOR CREATORS</p>
        <h2 className="h2 mt-2! text-center">What will you make today?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {useCases.map(([icon, title, desc]) => (
            <div className="card card-hover" key={title}>
              <p className="text-3xl inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/10 border border-white/10" aria-hidden>{icon}</p>
              <h3 className="font-bold mt-3">{title}</h3>
              <p className="muted text-sm mt-2">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="pt-10">
        <p className="text-center text-xs font-bold tracking-widest text-fuchsia-300">SIMPLE FROM START TO FINISH</p>
        <h2 className="h2 mt-2! text-center">How It Works</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {steps.map(([title, desc], i) => (
            <div className="card" key={title}>
              <p className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black">{i + 1}</p>
              <h3 className="font-bold mt-3">{title}</h3>
              <p className="muted text-sm mt-2">{desc}</p>
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-4 text-sm">
          <div className="card">💎 <b>Quote first, always.</b> <span className="muted">You approve the exact credit cost before generation starts.</span></div>
          <div className="card">↩️ <b>Failed = refunded.</b> <span className="muted">If a generation fails, your credits come back.</span></div>
          <div className="card">🔒 <b>Editor stays private.</b> <span className="muted">Editing happens in your browser — your video file is not uploaded.</span></div>
        </div>
      </section>

      <div className="mt-10">
        <AdSlot placement="home" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />
        <SponsoredSlot />
      </div>

      {/* Pricing teaser */}
      <section className="pt-10">
        <div className="card relative overflow-hidden text-center py-10! px-6">
          <div aria-hidden className="hero-glow" />
          <p className="relative text-xs font-bold tracking-widest text-fuchsia-300">START FREE, GROW WHEN READY</p>
          <h2 className="h2 mt-2! relative">Your first videos are on us</h2>
          <p className="muted max-w-xl mx-auto relative">
            Sign up for 50 free credits, collect 10 more every day, and use the AI Editor free.
            Need more? See memberships and credit packs on the pricing page.
          </p>
          <div className="flex gap-3 justify-center mt-6 flex-wrap relative">
            <Link className="btn px-6!" href="/signup">Create free account</Link>
            <Link className="btn-ghost px-6!" href="/pricing">See pricing</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pt-10">
        <p className="text-center text-xs font-bold tracking-widest text-fuchsia-300">QUESTIONS</p>
        <h2 className="h2 mt-2! text-center">Frequently Asked Questions</h2>
        <div className="grid gap-3 max-w-3xl mx-auto mt-6">
          {faqs.map(([q, a]) => (
            <details className="card group" key={q}>
              <summary className="font-bold cursor-pointer list-none flex justify-between gap-3">
                {q}<span className="text-fuchsia-300 group-open:rotate-45 transition-transform" aria-hidden>+</span>
              </summary>
              <p className="muted text-sm mt-3">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="pt-12 text-center">
        <h2 className="h1 text-3xl! sm:text-4xl!">Your next video starts with <span className="grad">one idea</span></h2>
        <p className="muted mt-3">Type it. Generate it. Edit it free. Publish it today.</p>
        <Link className="btn px-8! py-3! text-base mt-6 shadow-lg shadow-violet-600/30" href="/studio">▶ Start Creating Free</Link>
      </section>
    </main>
  );
}

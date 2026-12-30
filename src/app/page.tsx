import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import { SponsoredSlot } from "@/components/monetization";

/* ---------- inline SVG icons (no emoji — professional product look) ---------- */
const paths: Record<string, string> = {
  spark: "M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z",
  image: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M9 9h.01",
  scissors: "M6 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8.5 7.5L20 19M8.5 16.5L20 5",
  play: "M7 4l13 8-13 8z",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  mic: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  frame: "M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3zM9 12l2 2 4-4",
  refresh: "M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4",
  wallet: "M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H5a2 2 0 0 1-2-2V7zM3 7l2-3h13M16.5 13.5h.01",
  arrow: "M4 12h16M14 6l6 6-6 6",
  check: "M4 12.5l5 5L20 6.5",
  phone: "M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",
  monitor: "M3 4h18v12H3zM9 20h6M12 16v4",
  square: "M5 5h14v14H5z",
};
function Icon({ name, className = "w-6 h-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

const tools = [
  { icon: "spark", title: "Text to Video", desc: "Describe a scene in words and generate real AI video in Studio. The exact credit cost is shown before you confirm — nothing is charged until you approve it.", href: "/studio", cta: "Open Studio", tag: "AI Studio" },
  { icon: "image", title: "Image to Video", desc: "Start from an image and describe the motion, so characters and style stay consistent from clip to clip.", href: "/studio", cta: "Animate an image", tag: "AI Studio" },
  { icon: "scissors", title: "AI Video Editor", desc: "Trim, change speed, add bold text and AI captions, then export with no watermark. Editing runs in your browser — your file is not uploaded.", href: "/editor", cta: "Edit free", tag: "Free · No watermark" },
  { icon: "layers", title: "Free Slideshow Video", desc: "Turn a topic into a captioned, animated slideshow video — free, no credits, rendered right in your browser.", href: "/free-generator", cta: "Make one free", tag: "Free · No credits" },
  { icon: "frame", title: "Every Format", desc: "Vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, square 1:1 for feeds. One idea, every platform.", href: "/studio", cta: "Pick a format", tag: "9:16 · 16:9 · 1:1" },
  { icon: "mic", title: "Creator Tools", desc: "Hand-picked partner tools for voiceover and more, so you can finish a complete video in one place.", href: "/affiliate", cta: "See tools", tag: "Partners" },
];

const useCases = [
  { grad: "from-violet-600 via-fuchsia-600 to-rose-500", label: "9:16", title: "Shorts & Reels", desc: "Hook-first vertical clips for YouTube Shorts, TikTok and Instagram — rankings, funny animals, satisfying loops." },
  { grad: "from-amber-400 via-orange-500 to-rose-500", label: "Cartoon", title: "Kids Songs & Rhymes", desc: "Bright cartoon scenes for nursery rhymes, counting songs and learning videos children love to repeat." },
  { grad: "from-sky-500 via-blue-600 to-indigo-700", label: "16:9", title: "Stories & Short Films", desc: "Build a longer story scene by scene with the same characters, then join and caption it in the Editor." },
  { grad: "from-emerald-400 via-teal-500 to-cyan-600", label: "1:1", title: "Ads & Product Videos", desc: "Turn a product photo or a simple idea into a moving promo for your shop, page or channel." },
];

const steps = [
  ["Write or upload", "Type a prompt describing your scene, or start from an image in Studio."],
  ["Choose format", "Pick duration and aspect ratio — 9:16, 16:9 or 1:1."],
  ["Confirm the cost", "See the exact credit cost first. Credits are charged only after you confirm, and failed generations are refunded."],
  ["Edit & publish", "Polish it free in the AI Editor — trim, text, captions — then upload anywhere."],
];


const promptIdeas = [
  { cat: "Shorts · 9:16", grad: "from-violet-600 to-fuchsia-600", prompt: "A funny cat in sunglasses dancing on a rooftop at sunset, city lights behind, energetic camera push-in, vertical video", href: "/studio", cta: "Try in Studio" },
  { cat: "Kids rhyme · 16:9", grad: "from-amber-400 to-rose-500", prompt: "Four cute cartoon friends — a bear, a rabbit, an elephant and a star — dancing and counting balloons from 1 to 10, bright colours, 3D cartoon", href: "/studio", cta: "Try in Studio" },
  { cat: "Satisfying loop · 9:16", grad: "from-sky-500 to-indigo-600", prompt: "Glossy paint swirling into a perfect rainbow spiral, smooth slow motion, seamless loop, vertical video", href: "/studio", cta: "Try in Studio" },
  { cat: "Story scene · 16:9", grad: "from-indigo-600 to-blue-700", prompt: "A lone astronaut receives a mysterious signal on a dark planet, cinematic lighting, slow dolly shot, film look", href: "/studio", cta: "Try in Studio" },
  { cat: "Product promo · 1:1", grad: "from-emerald-400 to-teal-600", prompt: "A bottle of perfume rotating on a marble table with soft golden light and floating petals, luxury product video", href: "/studio", cta: "Try in Studio" },
  { cat: "Free slideshow · No credits", grad: "from-fuchsia-500 to-purple-700", prompt: "Topic idea: “5 amazing facts about elephants” — or any topic you like. Five captioned scenes, rendered free in your browser.", href: "/free-generator", cta: "Make it free" },
];

const templates = [
  { title: "Ranking Shorts template", format: "9:16 · 15-30s", steps: ["Generate 3-5 short clips in Studio", "Join them in the free Editor", "Add big ranking numbers + captions", "Export with no watermark, upload"], href: "/editor", cta: "Open the Editor" },
  { title: "Kids song template", format: "16:9 · 1-3 min", steps: ["Generate one scene per lyric line", "Keep the same characters with Image to Video", "Add lyrics as captions in the Editor", "Export and upload as a full video"], href: "/studio", cta: "Start in Studio" },
  { title: "Story / short film template", format: "16:9 · scene by scene", steps: ["Write your story as short scenes", "Generate each scene with consistent characters", "Join, trim and caption in the Editor", "Publish part by part or as one film"], href: "/studio", cta: "Start in Studio" },
  { title: "Free slideshow template", format: "Any topic · 0 credits", steps: ["Type any topic in the Free Generator", "AI makes 5 scene images with captions", "Your browser renders the moving video", "Download free — no signup, no watermark"], href: "/free-generator", cta: "Make one free" },
];

const faqs: [string, string][] = [
  ["Is generation real?", "Yes — Studio generates real AI video (PixVerse V6). You see the credit cost first and confirm before anything is charged. The AI Editor and slideshow generator are free and need no credits."],
  ["How many free credits do I get?", "50 credits when you sign up, plus a 10-credit daily reward. Failed generations are refunded automatically."],
  ["Is the AI Editor really free?", "Yes. Trim, speed, text, AI captions and export run in your browser, with no watermark and no credits. Your video file is not uploaded."],
  ["What sizes can I make?", "Vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, and square 1:1 for social feeds."],
  ["Can I use the videos on my channel?", "Yes — creators use VideoMelo for Shorts, kids content, stories and promos. As with any AI tool, check your platform's AI-content disclosure rules when you upload."],
  ["Do I need an account for the free tools?", "No. The AI Editor and the free slideshow generator work without signup and without credits. An account is only needed for Studio generation, so your 50 free credits and daily rewards can be saved to you."],
  ["What is the difference between Studio and the free slideshow?", "Studio generates real AI motion video from your prompt or image and uses credits (cost shown first). The free slideshow turns a topic into five AI scene images with captions and camera movement, rendered in your browser for free — great for facts, quotes and educational clips."],
  ["Can I make videos on my phone?", "Yes. VideoMelo is mobile-first — Studio, the Editor and the free generator all work in a phone browser, with big touch-friendly controls and vertical 9:16 formats for Shorts and Reels."],
  ["How do credits work?", "You get 50 credits at signup and 10 more every day. Studio shows the exact cost before you confirm, credits are charged only after you approve, and failed generations are refunded automatically."],
  ["What if a generation fails?", "Your credits are refunded. You are never charged for a video that did not generate."],
];

export default function Home() {
  return (
    <main className="vm-home">
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="vm-grid-bg" />
        <div aria-hidden className="vm-orb vm-orb-a" />
        <div aria-hidden className="vm-orb vm-orb-b" />
        <div className="relative max-w-6xl mx-auto px-4 pt-14 pb-16 sm:pt-20 lg:pb-24 grid lg:grid-cols-[1.05fr_.95fr] gap-12 items-center">
          <div className="text-center lg:text-left">
            <p className="vm-eyebrow mx-auto lg:mx-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AI VIDEO STUDIO · FREE TO START
            </p>
            <h1 className="mt-6 text-[2.6rem] leading-[1.04] sm:text-6xl font-black tracking-tight">
              Turn one idea into a{" "}
              <span className="grad">video people watch.</span>
            </h1>
            <p className="muted mt-5 text-base sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
              Generate real AI video from text and images, then edit it free with no
              watermark. Built for Shorts, kids songs, stories and promos — on any
              phone, in minutes.
            </p>
            <div className="flex gap-3 justify-center lg:justify-start mt-8 flex-wrap">
              <Link className="btn vm-btn-primary" href="/studio">
                <Icon name="play" className="w-4 h-4" /> Start creating free
              </Link>
              <Link className="btn-ghost vm-btn-ghost" href="/editor">
                <Icon name="scissors" className="w-4 h-4" /> Try the free editor
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 justify-center lg:justify-start text-[13px] text-slate-400">
              {["50 free signup credits", "+10 credits every day", "No card needed to start"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Icon name="check" className="w-3.5 h-3.5 text-emerald-400" /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product mockup */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden className="absolute -inset-6 bg-gradient-to-tr from-violet-600/25 via-fuchsia-500/10 to-sky-500/25 blur-2xl rounded-[2rem]" />
            <div className="relative rounded-2xl border border-white/12 bg-[#0b1026]/90 shadow-2xl shadow-black/60 overflow-hidden backdrop-blur">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/8 bg-white/[.03]">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-300/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 text-xs font-semibold text-slate-400">VideoMelo Studio</span>
                <span className="ml-auto text-[11px] font-bold text-emerald-300 bg-emerald-400/10 border border-emerald-400/25 rounded-full px-2 py-0.5">50 credits free</span>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-[11px] font-bold tracking-[.14em] text-fuchsia-300">PROMPT</p>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-100 bg-white/[.04] border border-white/8 rounded-xl px-3.5 py-3">
                  “A cute baby elephant splashing in a pond at sunrise, rainbow in the
                  sky, 3D cartoon style, vertical video”
                </p>
                <div className="flex flex-wrap gap-2 mt-3.5 text-xs">
                  {["9:16 Vertical", "5 seconds", "Cartoon style"].map((chip) => (
                    <span key={chip} className="border border-white/12 bg-white/[.04] rounded-full px-3 py-1 text-slate-300">{chip}</span>
                  ))}
                  <span className="border border-violet-400/30 bg-violet-500/10 rounded-full px-3 py-1 text-violet-200 font-semibold">Cost shown before you confirm</span>
                </div>
                {/* timeline */}
                <div className="mt-5 space-y-2" aria-hidden>
                  <div className="flex gap-1.5">
                    <span className="h-9 flex-[2] rounded-md bg-gradient-to-r from-violet-500/70 to-fuchsia-500/70" />
                    <span className="h-9 flex-[3] rounded-md bg-gradient-to-r from-fuchsia-500/60 to-rose-500/60" />
                    <span className="h-9 flex-[2] rounded-md bg-gradient-to-r from-sky-500/60 to-blue-600/60" />
                  </div>
                  <div className="flex gap-1.5">
                    <span className="h-4 flex-[4] rounded bg-white/12" />
                    <span className="h-4 flex-[3] rounded bg-white/8" />
                  </div>
                </div>
                <Link href="/studio" className="btn vm-btn-primary w-full justify-center mt-5">
                  Generate a video like this <Icon name="arrow" className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="vm-float-card left-0 -bottom-5 hidden sm:flex">
              <Icon name="shield" className="w-5 h-5 text-emerald-300" />
              <span><b>Failed = refunded</b><br /><span className="text-slate-400">Credits come back automatically</span></span>
            </div>
            <div className="vm-float-card right-0 -top-5 hidden sm:flex">
              <Icon name="scissors" className="w-5 h-5 text-sky-300" />
              <span><b>Free editor</b><br /><span className="text-slate-400">No watermark, no upload</span></span>
            </div>
          </div>
        </div>

        {/* Honest stats bar */}
        <div className="relative border-y border-white/8 bg-white/[.02]">
          <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[["50", "free signup credits"], ["+10", "credits every day"], ["3", "video formats"], ["0", "watermark in the Editor"]].map(([n, l]) => (
              <div key={l}>
                <p className="text-2xl sm:text-3xl font-black tracking-tight grad">{n}</p>
                <p className="text-xs sm:text-[13px] muted mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4">
        {/* ---------------- Tools (bento) ---------------- */}
        <section id="features" className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Everything in one place</p>
          <h2 className="vm-h2">Tools creators actually use</h2>
          <p className="muted text-center max-w-xl mx-auto mt-3">
            Generate, animate and edit without jumping between five different websites.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            {tools.map((t, i) => (
              <article key={t.title}
                className={`vm-card group ${i === 0 ? "sm:col-span-2 lg:col-span-1 lg:row-span-1" : ""}`}>
                <div className="flex items-start justify-between">
                  <span className="vm-icon-badge"><Icon name={t.icon} /></span>
                  <span className="text-[11px] font-bold tracking-wide text-slate-400 border border-white/10 rounded-full px-2.5 py-1">{t.tag}</span>
                </div>
                <h3 className="font-bold text-lg mt-4 tracking-tight">{t.title}</h3>
                <p className="muted text-sm leading-relaxed mt-2 flex-1">{t.desc}</p>
                <Link href={t.href} className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-fuchsia-300 hover:text-fuchsia-200">
                  {t.cta} <Icon name="arrow" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- Use cases ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Made for creators</p>
          <h2 className="vm-h2">What will you make today?</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            {useCases.map((u) => (
              <article key={u.title} className="vm-card !p-0 overflow-hidden group">
                <div className={`relative h-32 bg-gradient-to-br ${u.grad}`}>
                  <div aria-hidden className="absolute inset-0 vm-thumb-lines" />
                  <span className="absolute top-3 left-3 text-[11px] font-black tracking-wide bg-black/35 backdrop-blur rounded-full px-2.5 py-1">{u.label}</span>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-11 h-11 rounded-full bg-white/20 backdrop-blur border border-white/40 flex items-center justify-center transition-transform group-hover:scale-110">
                      <Icon name="play" className="w-5 h-5 text-white" />
                    </span>
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold tracking-tight">{u.title}</h3>
                  <p className="muted text-sm leading-relaxed mt-2">{u.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>


        {/* ---------------- Prompt ideas gallery ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">No blank page</p>
          <h2 className="vm-h2">Start from a prompt that works</h2>
          <p className="muted text-center max-w-xl mx-auto mt-3">
            Copy an idea, change the character or place, and make it yours.
            Good prompts name the subject, the action, the style and the format.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            {promptIdeas.map((idea) => (
              <article key={idea.prompt} className="vm-card">
                <span className={`self-start text-[11px] font-black tracking-wide text-white bg-gradient-to-r ${idea.grad} rounded-full px-2.5 py-1`}>{idea.cat}</span>
                <p className="text-sm leading-relaxed mt-4 flex-1 text-slate-200">“{idea.prompt}”</p>
                <Link href={idea.href} className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-fuchsia-300 hover:text-fuchsia-200">
                  {idea.cta} <Icon name="arrow" className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
          <p className="muted text-center text-sm mt-6">
            Tip: one clear action per clip works best — “dancing”, “splashing”, “running towards camera”.
          </p>
        </section>

        {/* ---------------- Templates / workflows ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Creator workflows</p>
          <h2 className="vm-h2">Templates for videos people publish</h2>
          <p className="muted text-center max-w-xl mx-auto mt-3">
            The same workflows creators use for daily Shorts, kids channels,
            stories and promos — step by step, with free tools where possible.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mt-10">
            {templates.map((t) => (
              <article key={t.title} className="vm-card">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-lg tracking-tight">{t.title}</h3>
                  <span className="text-[11px] font-bold tracking-wide text-slate-400 border border-white/10 rounded-full px-2.5 py-1 shrink-0">{t.format}</span>
                </div>
                <ol className="mt-4 space-y-2.5 flex-1">
                  {t.steps.map((step, i) => (
                    <li key={step} className="flex gap-2.5 text-sm muted leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-violet-500/20 border border-violet-400/40 text-violet-200 text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <Link href={t.href} className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-fuchsia-300 hover:text-fuchsia-200">
                  {t.cta} <Icon name="arrow" className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- Honest by design ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Honest by design</p>
          <h2 className="vm-h2">No fake “unlimited free” promises</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            {[
              ["shield", "Real generation", "Studio really generates AI video. If a tool is a slideshow, we label it a slideshow — never dressed up as full motion."],
              ["wallet", "Price before you pay", "The exact credit cost is quoted before generation. Nothing is charged until you confirm."],
              ["refresh", "Failures refunded", "If a generation fails, your credits come back automatically. You never pay for a video that did not generate."],
              ["check", "Free tools stay free", "The Editor and slideshow generator need no credits, no watermark and no signup — editing happens in your browser."],
            ].map(([icon, title, desc]) => (
              <div key={title} className="vm-card">
                <span className="vm-icon-badge"><Icon name={icon} className="w-5 h-5" /></span>
                <h3 className="font-bold mt-4 tracking-tight">{title}</h3>
                <p className="muted text-sm leading-relaxed mt-2">{desc}</p>
              </div>
            ))}
          </div>
          <div className="max-w-3xl mx-auto mt-10 text-center">
            <h3 className="font-bold text-lg tracking-tight">A free AI video generator built for small creators</h3>
            <p className="muted text-sm leading-relaxed mt-3">
              VideoMelo AI helps creators turn text and images into videos for
              YouTube Shorts, TikTok, Instagram Reels and full YouTube uploads —
              funny animal rankings, kids songs and rhymes, satisfying loops,
              short stories and product promos. Start with{" "}
              <Link href="/free-generator" className="text-fuchsia-300 font-semibold">the free slideshow generator</Link>,
              polish any clip in{" "}
              <Link href="/editor" className="text-fuchsia-300 font-semibold">the free AI Editor</Link>,
              and use{" "}
              <Link href="/studio" className="text-fuchsia-300 font-semibold">Studio</Link>{" "}
              when you want full AI motion with consistent characters. Everything
              works on a phone, formats cover 9:16, 16:9 and 1:1, and you always
              see the credit cost before you confirm.
            </p>
          </div>
        </section>

        {/* ---------------- How it works ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Simple from start to finish</p>
          <h2 className="vm-h2">From prompt to published in four steps</h2>
          <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10 list-none">
            {steps.map(([title, desc], i) => (
              <li key={title} className="vm-card relative">
                <span className="text-5xl font-black text-white/[.07] absolute top-3 right-4 select-none" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center font-black text-sm shadow-lg shadow-violet-600/30">
                  {i + 1}
                </span>
                <h3 className="font-bold mt-4 tracking-tight">{title}</h3>
                <p className="muted text-sm leading-relaxed mt-2">{desc}</p>
              </li>
            ))}
          </ol>
          <div className="grid sm:grid-cols-3 gap-4 mt-4">
            {[
              ["wallet", "Quote first, always.", "You approve the exact credit cost before generation starts."],
              ["refresh", "Failed = refunded.", "If a generation fails, your credits come back."],
              ["shield", "Editor stays private.", "Editing happens in your browser — files are not uploaded."],
            ].map(([icon, title, desc]) => (
              <div key={title} className="vm-card !py-5 flex gap-3.5">
                <span className="vm-icon-badge shrink-0"><Icon name={icon} className="w-5 h-5" /></span>
                <p className="text-sm leading-relaxed"><b>{title}</b>{" "}
                  <span className="muted">{desc}</span></p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-14">
          <AdSlot placement="home" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />
          <SponsoredSlot />
        </div>

        {/* ---------------- Pricing teaser ---------------- */}
        <section className="pt-16 sm:pt-20">
          <div className="relative overflow-hidden rounded-3xl border border-violet-400/25 bg-gradient-to-br from-violet-600/[.14] via-white/[.03] to-sky-600/[.12] px-6 py-12 sm:py-14 text-center">
            <div aria-hidden className="vm-grid-bg opacity-60" />
            <div className="relative">
              <p className="vm-section-eyebrow">Start free, grow when ready</p>
              <h2 className="vm-h2">Your first videos are on us</h2>
              <p className="muted max-w-xl mx-auto mt-3 leading-relaxed">
                Sign up for 50 free credits, collect 10 more every day, and use the
                AI Editor and slideshow generator free. Need more? See memberships
                and credit packs on the pricing page.
              </p>
              <div className="flex gap-3 justify-center mt-7 flex-wrap">
                <Link className="btn vm-btn-primary" href="/signup">Create free account</Link>
                <Link className="btn-ghost vm-btn-ghost" href="/pricing">See pricing</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Free limits, honestly ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">No fake unlimited-free</p>
          <h2 className="vm-h2">Free limits, stated plainly</h2>
          <p className="muted text-center max-w-2xl mx-auto mt-4 leading-relaxed">
            AI motion generation costs real computing power per clip, so no honest
            tool is unlimited-free. Here is exactly what is free on VideoMelo,
            and what uses credits — before you spend anything.
          </p>
          <div className="grid gap-4 sm:grid-cols-3 max-w-4xl mx-auto mt-10">
            {[
              ["Free, no credits", "The AI Editor and the 5-scene slideshow generator run in your browser: no credits, no watermark on Editor exports, no signup needed."],
              ["Studio credits", "Real AI motion generation uses credits: 50 free at signup, +10 every day. The exact cost is shown before you confirm, and failed generations are refunded."],
              ["Check any free tier", "Across the industry, free AI video usually means a few credits, a watermark, lower resolution, or a non-commercial licence. Always verify limits and licence before publishing monetised work."],
            ].map(([title, desc]) => (
              <article key={title} className="vm-card">
                <h3 className="font-bold tracking-tight">{title}</h3>
                <p className="muted text-sm leading-relaxed mt-2">{desc}</p>
              </article>
            ))}
          </div>
          <p className="muted text-center mt-6 text-sm">
            Read the full explanation:{" "}
            <Link className="underline" href="/guides/ai-video-credits-and-free-limits">
              AI video credits and free limits
            </Link>
          </p>
        </section>

        {/* ---------------- Creator guides ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Learn before you spend</p>
          <h2 className="vm-h2">Creator guides</h2>
          <p className="muted text-center max-w-2xl mx-auto mt-4 leading-relaxed">
            Free, practical guides to AI video: how generation works, how to
            write prompts that produce usable clips, and how to make slideshow
            videos without spending a single credit.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 max-w-4xl mx-auto mt-10">
            {[
              ["How an AI Video Generator Works", "Text-to-video and image-to-video explained in plain language — why clips are short, how credits work, and how longer videos are assembled scene by scene.", "/guides/how-ai-video-generator-works"],
              ["AI Video Prompt Guide", "The five-part prompt structure (subject, action, setting, camera, style) with copy-ready examples for Shorts, kids' songs and promos.", "/guides/ai-video-prompt-guide"],
              ["Slideshow Video Guide", "Make captioned, animated slideshow videos free in your browser — topic, scene list, hook-first captions and the right format for each platform.", "/guides/slideshow-video-guide"],
              ["Frequently Asked Questions", "Free credits, refunds, the free editor, formats, publishing AI videos, privacy and support — straight answers, no hype.", "/guides/faq"],
            ].map(([title, desc, href]) => (
              <article key={href} className="vm-card">
                <h3 className="font-bold tracking-tight">
                  <Link className="hover:underline" href={href}>{title}</Link>
                </h3>
                <p className="muted text-sm leading-relaxed mt-2">{desc}</p>
                <Link className="inline-block mt-3 text-fuchsia-300 text-sm font-semibold hover:underline" href={href}>
                  Read the guide →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Questions</p>
          <h2 className="vm-h2">Frequently asked questions</h2>
          <div className="grid gap-3 max-w-3xl mx-auto mt-10">
            {faqs.map(([q, a]) => (
              <details key={q} className="vm-card group !py-0">
                <summary className="font-bold cursor-pointer list-none flex justify-between items-center gap-3 py-4 tracking-tight">
                  {q}
                  <span className="text-fuchsia-300 text-xl leading-none transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="muted text-sm leading-relaxed pb-5">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------------- Final CTA ---------------- */}
        <section className="pt-16 sm:pt-20 pb-4 text-center">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Your next video starts with <span className="grad">one idea</span>
          </h2>
          <p className="muted mt-4">Type it. Generate it. Edit it free. Publish it today.</p>
          <Link className="btn vm-btn-primary mt-7" href="/studio">
            <Icon name="play" className="w-4 h-4" /> Start creating free
          </Link>
        </section>
      </div>
    </main>
  );
}

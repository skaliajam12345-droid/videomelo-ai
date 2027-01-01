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
  frame: "M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3zM9 12l2 2 4-4",
  refresh: "M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4",
  wallet: "M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H5a2 2 0 0 1-2-2V7zM3 7l2-3h13M16.5 13.5h.01",
  arrow: "M4 12h16M14 6l6 6-6 6",
  check: "M4 12.5l5 5L20 6.5",
  canvas: "M4 4h16v16H4zM4 4v16M9 4v16M4 15h16",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3 2.7-5 6-5s6 2 6 5M16 4.5a3.5 3.5 0 0 1 0 6.8M18.5 15.4c1.7.7 2.5 2.3 2.5 4.6",
  book: "M5 3h13a1 1 0 0 1 1 1v16H6a1 1 0 0 1-1-1V3zM5 17a1 1 0 0 1 1-1h13",
};
function Icon({ name, className = "w-6 h-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

const features = [
  { icon: "canvas", title: "AI Movie Workspace", desc: "Plan a full movie on one canvas — up to 15 chapters and 450 clips. Organise scenes as cards, branch alternative versions, keep characters consistent, and generate scene by scene.", href: "/workspace", cta: "Open the Workspace", tag: "New" },
  { icon: "spark", title: "Text to Video", desc: "Describe a scene in words and generate real AI video in Studio. The exact credit cost is shown before you confirm — nothing is charged until you approve it.", href: "/studio", cta: "Open Studio", tag: "AI Studio" },
  { icon: "image", title: "Image to Video", desc: "Start from an image and describe the motion, so characters and style stay consistent from clip to clip.", href: "/studio", cta: "Animate an image", tag: "AI Studio" },
  { icon: "layers", title: "Free Slideshow Video", desc: "Turn a topic into a captioned, animated slideshow video — free, no credits, no signup, rendered right in your browser.", href: "/free-generator", cta: "Make one free", tag: "Free · No credits" },
  { icon: "scissors", title: "AI Video Editor", desc: "Trim, change speed, add bold text and AI captions, then export with no watermark. Editing runs in your browser — your file is not uploaded.", href: "/editor", cta: "Edit free", tag: "Free · No watermark" },
  { icon: "users", title: "Character Library", desc: "Save character reference images and fixed descriptions in the Workspace, then reuse the same character across every scene of your story.", href: "/workspace", cta: "Plan your cast", tag: "Workspace" },
];

const useCases = [
  { label: "9:16", title: "Shorts & Reels", desc: "Hook-first vertical clips for YouTube Shorts, TikTok and Instagram — rankings, funny animals, satisfying loops." },
  { label: "Cartoon", title: "Kids Songs & Rhymes", desc: "Bright cartoon scenes for nursery rhymes, counting songs and learning videos children love to repeat." },
  { label: "16:9", title: "Stories & Short Films", desc: "Build a longer story scene by scene in the Workspace with the same characters, then join and caption it in the Editor." },
  { label: "1:1", title: "Ads & Product Videos", desc: "Turn a product photo or a simple idea into a moving promo for your shop, page or channel." },
];

const steps = [
  ["Start with an idea", "Open the Workspace and write your story, or type one prompt in Studio."],
  ["Break it into scenes", "Chapters and scene cards keep a long story organised — camera, dialogue and music notes per scene."],
  ["Confirm the cost", "See the exact credit cost first. Credits are charged only after you confirm, and failed generations are refunded."],
  ["Edit & publish", "Polish it free in the AI Editor — trim, text, captions — then upload anywhere."],
];

const promptIdeas = [
  { cat: "Shorts · 9:16", prompt: "A funny cat in sunglasses dancing on a rooftop at sunset, city lights behind, energetic camera push-in, vertical video", href: "/studio", cta: "Try in Studio" },
  { cat: "Kids rhyme · 16:9", prompt: "Four cute cartoon friends — a bear, a rabbit, an elephant and a star — dancing and counting balloons from 1 to 10, bright colours, 3D cartoon", href: "/studio", cta: "Try in Studio" },
  { cat: "Satisfying loop · 9:16", prompt: "Glossy paint swirling into a perfect rainbow spiral, smooth slow motion, seamless loop, vertical video", href: "/studio", cta: "Try in Studio" },
  { cat: "Story scene · 16:9", prompt: "A lone astronaut receives a mysterious signal on a dark planet, cinematic lighting, slow dolly shot, film look", href: "/workspace", cta: "Plan it in Workspace" },
  { cat: "Product promo · 1:1", prompt: "A bottle of perfume rotating on a marble table with soft golden light and floating petals, luxury product video", href: "/studio", cta: "Try in Studio" },
  { cat: "Free slideshow · No credits", prompt: "Topic idea: “5 amazing facts about elephants” — or any topic you like. Five captioned scenes, rendered free in your browser.", href: "/free-generator", cta: "Make it free" },
];

const templates = [
  { title: "Ranking Shorts template", format: "9:16 · 15-30s", steps: ["Generate 3-5 short clips in Studio", "Join them in the free Editor", "Add big ranking numbers + captions", "Export with no watermark, upload"], href: "/editor", cta: "Open the Editor" },
  { title: "Kids song template", format: "16:9 · 1-3 min", steps: ["Generate one scene per lyric line", "Keep the same characters with Image to Video", "Add lyrics as captions in the Editor", "Export and upload as a full video"], href: "/workspace", cta: "Plan in Workspace" },
  { title: "Story / short film template", format: "16:9 · scene by scene", steps: ["Write your story as chapters and scenes", "Generate each scene with consistent characters", "Join, trim and caption in the Editor", "Publish part by part or as one film"], href: "/workspace", cta: "Open the Workspace" },
  { title: "Free slideshow template", format: "Any topic · 0 credits", steps: ["Type any topic in the Free Generator", "AI makes 5 scene images with captions", "Your browser renders the moving video", "Download free — no signup, no watermark"], href: "/free-generator", cta: "Make one free" },
];

const guides = [
  ["How an AI Video Generator Works", "Text-to-video and image-to-video explained in plain language — why clips are short, how credits work, and how longer videos are assembled scene by scene.", "/guides/how-ai-video-generator-works"],
  ["AI Video Prompt Guide", "The five-part prompt structure (subject, action, setting, camera, style) with copy-ready examples for Shorts, kids' songs and promos.", "/guides/ai-video-prompt-guide"],
  ["Shorts Hook: The First Two Seconds", "Why viewers swipe away, and how to open a Short with the strongest moment first so more people stay to watch.", "/guides/shorts-hook-first-two-seconds"],
  ["AI Video Credits and Free Limits", "What “free” really means across AI video tools — credits, watermarks, resolution and licences — stated plainly.", "/guides/ai-video-credits-and-free-limits"],
  ["Slideshow Video Guide", "Make captioned, animated slideshow videos free in your browser — topic, scene list, hook-first captions and the right format for each platform.", "/guides/slideshow-video-guide"],
  ["Publish Checklist: Copyright & AI Disclosure", "Before you upload: music rights, reused content, and how to label AI-made video on each platform.", "/guides/publish-checklist-copyright-ai-disclosure"],
];

const faqs: [string, string][] = [
  ["Is generation real?", "Yes — Studio and the Workspace generate real AI video (PixVerse V6). You see the credit cost first and confirm before anything is charged. The AI Editor and slideshow generator are free and need no credits."],
  ["What is the AI Movie Workspace?", "A canvas for planning longer videos: chapters, scene cards, a character library and a timeline, with generation built in. It supports up to 15 chapters and 450 clips per project. Projects currently save in your browser."],
  ["How many free credits do I get?", "50 credits when you sign up, plus a 10-credit daily reward. Failed generations are refunded automatically."],
  ["Is the AI Editor really free?", "Yes. Trim, speed, text, AI captions and export run in your browser, with no watermark and no credits. Your video file is not uploaded."],
  ["What sizes can I make?", "Vertical 9:16 for Shorts and Reels, wide 16:9 for YouTube, and square 1:1 for social feeds."],
  ["Can I use the videos on my channel?", "Yes — creators use VideoMelo for Shorts, kids content, stories and promos. As with any AI tool, check your platform's AI-content disclosure rules when you upload."],
  ["Do I need an account for the free tools?", "No. The AI Editor and the free slideshow generator work without signup and without credits. An account is only needed for Studio and Workspace generation, so your 50 free credits and daily rewards can be saved to you."],
  ["What is the difference between Studio and the free slideshow?", "Studio generates real AI motion video from your prompt or image and uses credits (cost shown first). The free slideshow turns a topic into five AI scene images with captions and camera movement, rendered in your browser for free — great for facts, quotes and educational clips."],
  ["Can I make videos on my phone?", "Yes. VideoMelo is mobile-first — Workspace, Studio, the Editor and the free generator all work in a phone browser, with big touch-friendly controls and vertical 9:16 formats for Shorts and Reels."],
  ["How do credits work?", "You get 50 credits at signup and 10 more every day. The exact cost is shown before you confirm, credits are charged only after you approve, and failed generations are refunded automatically."],
  ["What if a generation fails?", "Your credits are refunded. You are never charged for a video that did not generate."],
];

/* Honest UI illustration of the Workspace — labelled as a preview, not a demo video. */
function WorkspacePreview() {
  const scenes = [
    ["Scene 1", "Opening hook", "Done"],
    ["Scene 2", "The signal", "Done"],
    ["Scene 3", "First contact", "Ready"],
    ["Scene 4", "The choice", "Draft"],
    ["Scene 5", "Cliffhanger", "Draft"],
    ["Scene 6", "Part 2 tease", "Draft"],
  ];
  return (
    <figure className="vm-hp-preview" aria-label="Preview illustration of the VideoMelo AI Movie Workspace">
      <div className="vm-hp-preview-bar">
        <span className="vm-hp-dot bg-rose-400/80" />
        <span className="vm-hp-dot bg-amber-300/80" />
        <span className="vm-hp-dot bg-emerald-400/80" />
        <span className="ml-2 text-xs font-semibold text-slate-400">VideoMelo Workspace</span>
        <span className="ml-auto text-[11px] font-semibold text-slate-400 border border-white/10 rounded-full px-2 py-0.5">Preview</span>
      </div>
      <div className="vm-hp-preview-body">
        <div className="vm-hp-preview-side" aria-hidden>
          {["Dashboard", "Movie Canvas", "Story Generator", "Characters", "Media", "History"].map((item, i) => (
            <span key={item} className={i === 1 ? "vm-hp-nav vm-hp-nav-on" : "vm-hp-nav"}>{item}</span>
          ))}
        </div>
        <div className="vm-hp-preview-canvas">
          <p className="vm-hp-chapter">Chapter 1 · The Signal</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {scenes.map(([scene, title, status]) => (
              <div key={scene} className="vm-hp-scene">
                <div className="vm-hp-scene-thumb"><Icon name="play" className="w-4 h-4 text-slate-300" /></div>
                <p className="text-[11px] font-bold text-slate-200 mt-2">{scene}</p>
                <p className="text-[11px] text-slate-400 leading-tight">{title}</p>
                <span className={status === "Done" ? "vm-hp-status vm-hp-status-done" : "vm-hp-status"}>{status}</span>
              </div>
            ))}
          </div>
          <div className="vm-hp-timeline" aria-hidden>
            <span style={{ flex: 2 }} /><span style={{ flex: 3 }} /><span style={{ flex: 2 }} /><span style={{ flex: 3 }} />
          </div>
        </div>
        <div className="vm-hp-preview-right" aria-hidden>
          <p className="vm-hp-label">Prompt</p>
          <p className="vm-hp-prompt">“A lone astronaut receives a mysterious signal…”</p>
          <p className="vm-hp-label mt-3">Format</p>
          <div className="flex gap-1.5 mt-1.5">
            {["9:16", "16:9", "1:1"].map((f, i) => (
              <span key={f} className={i === 1 ? "vm-hp-chip vm-hp-chip-on" : "vm-hp-chip"}>{f}</span>
            ))}
          </div>
          <p className="vm-hp-label mt-3">Cost</p>
          <p className="text-[11px] text-slate-400 mt-1">Shown before you confirm. Failed = refunded.</p>
          <span className="vm-hp-generate">Generate scene</span>
        </div>
      </div>
      <figcaption className="sr-only">
        Illustration of the Workspace: sidebar, scene canvas with chapter cards, prompt panel and timeline.
      </figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <main className="vm-home vm-hp">
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="vm-hp-glow" />
        <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-12 sm:pt-16 text-center">
          <p className="vm-eyebrow mx-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            AI MOVIE WORKSPACE · FREE TO START
          </p>
          <h1 className="mt-6 text-[2.35rem] leading-[1.08] sm:text-5xl font-black tracking-tight max-w-3xl mx-auto">
            Plan the movie. Generate every scene.{" "}
            <span className="grad">Publish it.</span>
          </h1>
          <p className="muted mt-5 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            VideoMelo is a calm, professional workspace for AI video: story chapters,
            scene cards and consistent characters on one canvas — plus a free
            slideshow generator and a free no-watermark editor. On any phone.
          </p>
          <div className="flex gap-3 justify-center mt-8 flex-wrap">
            <Link className="btn vm-btn-primary" href="/workspace">
              <Icon name="canvas" className="w-4 h-4" /> Open the Workspace
            </Link>
            <Link className="btn-ghost vm-btn-ghost" href="/free-generator">
              <Icon name="layers" className="w-4 h-4" /> Make a free slideshow
            </Link>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 justify-center text-[13px] text-slate-400">
            {["50 free signup credits", "+10 credits every day", "No card needed to start"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Icon name="check" className="w-3.5 h-3.5 text-emerald-400" /> {t}
              </li>
            ))}
          </ul>

          <div className="mt-12 text-left">
            <WorkspacePreview />
          </div>
        </div>

        {/* Honest stats bar */}
        <div className="relative border-y border-white/8 bg-white/[.02]">
          <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[["50", "free signup credits"], ["+10", "credits every day"], ["450", "clips per movie project"], ["0", "watermark in the Editor"]].map(([n, l]) => (
              <div key={l}>
                <p className="text-2xl sm:text-3xl font-black tracking-tight text-white">{n}</p>
                <p className="text-xs sm:text-[13px] muted mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4">
        {/* ---------------- Features ---------------- */}
        <section id="features" className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Everything in one place</p>
          <h2 className="vm-h2">Tools creators actually use</h2>
          <p className="muted text-center max-w-xl mx-auto mt-3">
            Plan, generate and edit without jumping between five different websites.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            {features.map((t) => (
              <article key={t.title} className="vm-card vm-hp-card group">
                <div className="flex items-start justify-between">
                  <span className="vm-icon-badge"><Icon name={t.icon} /></span>
                  <span className="text-[11px] font-bold tracking-wide text-slate-400 border border-white/10 rounded-full px-2.5 py-1">{t.tag}</span>
                </div>
                <h3 className="font-bold text-lg mt-4 tracking-tight">{t.title}</h3>
                <p className="muted text-sm leading-relaxed mt-2 flex-1">{t.desc}</p>
                <Link href={t.href} className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-violet-300 hover:text-violet-200">
                  {t.cta} <Icon name="arrow" className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- How it works ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Simple from start to finish</p>
          <h2 className="vm-h2">From idea to published in four steps</h2>
          <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10 list-none">
            {steps.map(([title, desc], i) => (
              <li key={title} className="vm-card vm-hp-card relative">
                <span className="text-5xl font-black text-white/[.06] absolute top-3 right-4 select-none" aria-hidden>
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
        </section>

        {/* ---------------- Use cases ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Made for creators</p>
          <h2 className="vm-h2">What will you make today?</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            {useCases.map((u) => (
              <article key={u.title} className="vm-card vm-hp-card">
                <span className="self-start text-[11px] font-black tracking-wide text-violet-200 border border-violet-400/30 bg-violet-500/10 rounded-full px-2.5 py-1">{u.label}</span>
                <h3 className="font-bold tracking-tight mt-4">{u.title}</h3>
                <p className="muted text-sm leading-relaxed mt-2">{u.desc}</p>
              </article>
            ))}
          </div>
          <div className="max-w-3xl mx-auto mt-10 text-center">
            <h3 className="font-bold text-lg tracking-tight">A free AI video generator built for small creators</h3>
            <p className="muted text-sm leading-relaxed mt-3">
              VideoMelo AI helps creators turn text and images into videos for
              YouTube Shorts, TikTok, Instagram Reels and full YouTube uploads —
              funny animal rankings, kids songs and rhymes, satisfying loops,
              short stories and product promos. Start with{" "}
              <Link href="/free-generator" className="text-violet-300 font-semibold">the free slideshow generator</Link>,
              plan a longer story in{" "}
              <Link href="/workspace" className="text-violet-300 font-semibold">the Workspace</Link>,
              polish any clip in{" "}
              <Link href="/editor" className="text-violet-300 font-semibold">the free AI Editor</Link>,
              and use{" "}
              <Link href="/studio" className="text-violet-300 font-semibold">Studio</Link>{" "}
              when you want full AI motion with consistent characters. Everything
              works on a phone, formats cover 9:16, 16:9 and 1:1, and you always
              see the credit cost before you confirm.
            </p>
          </div>
        </section>

        {/* ---------------- Prompt ideas ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">No blank page</p>
          <h2 className="vm-h2">Start from a prompt that works</h2>
          <p className="muted text-center max-w-xl mx-auto mt-3">
            Copy an idea, change the character or place, and make it yours.
            Good prompts name the subject, the action, the style and the format.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">
            {promptIdeas.map((idea) => (
              <article key={idea.prompt} className="vm-card vm-hp-card">
                <span className="self-start text-[11px] font-black tracking-wide text-slate-300 border border-white/12 bg-white/[.04] rounded-full px-2.5 py-1">{idea.cat}</span>
                <p className="text-sm leading-relaxed mt-4 flex-1 text-slate-200">“{idea.prompt}”</p>
                <Link href={idea.href} className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-violet-300 hover:text-violet-200">
                  {idea.cta} <Icon name="arrow" className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
          <p className="muted text-center text-sm mt-6">
            Tip: one clear action per clip works best — “dancing”, “splashing”, “running towards camera”.
          </p>
        </section>

        {/* ---------------- Templates ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Creator workflows</p>
          <h2 className="vm-h2">Templates for videos people publish</h2>
          <p className="muted text-center max-w-xl mx-auto mt-3">
            The same workflows creators use for daily Shorts, kids channels,
            stories and promos — step by step, with free tools where possible.
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mt-10">
            {templates.map((t) => (
              <article key={t.title} className="vm-card vm-hp-card">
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
                <Link href={t.href} className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-violet-300 hover:text-violet-200">
                  {t.cta} <Icon name="arrow" className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-14">
          <AdSlot placement="home" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />
          <SponsoredSlot />
        </div>

        {/* ---------------- Pricing + free limits, honestly ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Start free, grow when ready</p>
          <h2 className="vm-h2">Pricing and free limits, stated plainly</h2>
          <p className="muted text-center max-w-2xl mx-auto mt-4 leading-relaxed">
            AI motion generation costs real computing power per clip, so no honest
            tool is unlimited-free. Here is exactly what is free on VideoMelo,
            and what uses credits — before you spend anything.
          </p>
          <div className="grid gap-4 md:grid-cols-3 max-w-5xl mx-auto mt-10">
            <article className="vm-card vm-hp-card">
              <span className="vm-icon-badge"><Icon name="check" className="w-5 h-5" /></span>
              <h3 className="font-bold text-lg mt-4 tracking-tight">Free, no credits</h3>
              <p className="muted text-sm leading-relaxed mt-2 flex-1">
                The AI Editor and the 5-scene slideshow generator run in your
                browser: no credits, no watermark on Editor exports, no signup needed.
              </p>
              <Link href="/free-generator" className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-violet-300 hover:text-violet-200">
                Make one free <Icon name="arrow" className="w-4 h-4" />
              </Link>
            </article>
            <article className="vm-card vm-hp-card vm-hp-card-featured">
              <span className="vm-icon-badge"><Icon name="wallet" className="w-5 h-5" /></span>
              <h3 className="font-bold text-lg mt-4 tracking-tight">Studio &amp; Workspace credits</h3>
              <p className="muted text-sm leading-relaxed mt-2 flex-1">
                Real AI motion generation uses credits: 50 free at signup, +10
                every day. The exact cost is quoted before you confirm, credits
                are charged only after you approve, and failed generations are
                refunded automatically.
              </p>
              <Link href="/signup" className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-violet-300 hover:text-violet-200">
                Create free account <Icon name="arrow" className="w-4 h-4" />
              </Link>
            </article>
            <article className="vm-card vm-hp-card">
              <span className="vm-icon-badge"><Icon name="shield" className="w-5 h-5" /></span>
              <h3 className="font-bold text-lg mt-4 tracking-tight">Memberships &amp; credit packs</h3>
              <p className="muted text-sm leading-relaxed mt-2 flex-1">
                Need more generation? Memberships and credit packs are listed on
                the pricing page with their current prices. Across the industry,
                always verify free-tier limits and licence before publishing
                monetised work.
              </p>
              <Link href="/pricing" className="mt-5 inline-flex items-center gap-1.5 font-bold text-sm text-violet-300 hover:text-violet-200">
                See pricing <Icon name="arrow" className="w-4 h-4" />
              </Link>
            </article>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 max-w-5xl mx-auto mt-4">
            {[
              ["shield", "Real generation", "If a tool is a slideshow, we label it a slideshow — never dressed up as full motion."],
              ["refresh", "Failures refunded", "You never pay for a video that did not generate."],
              ["frame", "Every format", "9:16 for Shorts and Reels, 16:9 for YouTube, 1:1 for feeds."],
            ].map(([icon, title, desc]) => (
              <div key={title} className="vm-card vm-hp-card !py-5 flex gap-3.5">
                <span className="vm-icon-badge shrink-0"><Icon name={icon} className="w-5 h-5" /></span>
                <p className="text-sm leading-relaxed"><b>{title}.</b>{" "}
                  <span className="muted">{desc}</span></p>
              </div>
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
            write prompts that produce usable clips, and how to publish safely.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-10">
            {guides.map(([title, desc, href]) => (
              <article key={href} className="vm-card vm-hp-card">
                <span className="vm-icon-badge"><Icon name="book" className="w-5 h-5" /></span>
                <h3 className="font-bold tracking-tight mt-4">
                  <Link className="hover:underline" href={href}>{title}</Link>
                </h3>
                <p className="muted text-sm leading-relaxed mt-2 flex-1">{desc}</p>
                <Link className="inline-flex items-center gap-1.5 mt-4 text-violet-300 text-sm font-bold hover:text-violet-200" href={href}>
                  Read the guide <Icon name="arrow" className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
          <p className="text-center mt-8">
            <Link className="btn-ghost vm-btn-ghost" href="/guides">
              <Icon name="book" className="w-4 h-4" /> Browse all creator guides
            </Link>
          </p>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section className="pt-16 sm:pt-20">
          <p className="vm-section-eyebrow">Questions</p>
          <h2 className="vm-h2">Frequently asked questions</h2>
          <div className="grid gap-3 max-w-3xl mx-auto mt-10">
            {faqs.map(([q, a]) => (
              <details key={q} className="vm-card vm-hp-card group !py-0">
                <summary className="font-bold cursor-pointer list-none flex justify-between items-center gap-3 py-4 tracking-tight">
                  {q}
                  <span className="text-violet-300 text-xl leading-none transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="muted text-sm leading-relaxed pb-5">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------------- Final CTA ---------------- */}
        <section className="pt-16 sm:pt-20 pb-4">
          <div className="vm-hp-final text-center">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Your next video starts with <span className="grad">one idea</span>
            </h2>
            <p className="muted mt-4">Plan it in the Workspace, or make a free slideshow in minutes.</p>
            <div className="flex gap-3 justify-center mt-7 flex-wrap">
              <Link className="btn vm-btn-primary" href="/workspace">
                <Icon name="canvas" className="w-4 h-4" /> Open the Workspace
              </Link>
              <Link className="btn-ghost vm-btn-ghost" href="/free-generator">
                <Icon name="play" className="w-4 h-4" /> Make one free
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

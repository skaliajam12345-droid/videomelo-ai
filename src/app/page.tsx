import Link from "next/link"; import AdSlot from "@/components/AdSlot"; import {SponsoredSlot} from "@/components/monetization";
const feats=[["Text to Video","Describe a scene and prepare a video project."],["Image to Video","Upload an image and describe the motion."],["AI Cartoon Generator","Kids songs, rhymes and cartoon ideas."],["AI Animation","Aspect ratios 9:16, 16:9 and 1:1."],["AI Video Editor","Trim, text, AI captions and export — free, no watermark, in your browser."]];
export default function Home(){return <main className="wrap">
 <section className="text-center py-14"><p className="text-fuchsia-300 font-bold">Create Amazing Videos With AI</p>
 <h1 className="h1 mt-3">Turn Your Ideas Into <span className="grad">Amazing AI Videos</span></h1>
 <p className="muted max-w-2xl mx-auto mt-4">Create beautiful videos from text and images using powerful AI technology.</p>
 <div className="flex gap-3 justify-center mt-7 flex-wrap"><Link className="btn" href="/studio">Start Creating</Link><Link className="btn-ghost" href="#features">Explore Features</Link></div>
 <p className="text-xs text-amber-200 mt-4">AI video generation is live in Studio.</p></section>
 <section id="features" className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">{feats.map(([t,d])=><div className="card" key={t}><h3 className="font-bold">{t}</h3><p className="muted text-sm mt-2">{d}</p></div>)}</section>
 <h2 className="h2">How It Works</h2><div className="grid md:grid-cols-3 gap-4">{["Write a prompt or upload an image","Choose duration and aspect ratio","Generate in Studio, or edit your own video free in AI Editor"].map((s,i)=><div className="card" key={s}><b className="text-fuchsia-300">{i+1}.</b> {s}</div>)}</div>
 <div className="mt-8"><AdSlot placement="home" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}/><SponsoredSlot/></div>
 <h2 className="h2">FAQ</h2><div className="grid gap-3"><div className="card"><b>Is generation real?</b><p className="muted">Yes — Studio generates real AI video (PixVerse V6). You see the credit cost first and confirm before anything is charged. The AI Editor is free and needs no credits.</p></div>
 <div className="card"><b>Free credits?</b><p className="muted">50 signup credits + 10 daily reward credits. Failed generations are refunded.</p></div></div></main>}

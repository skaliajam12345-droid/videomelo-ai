import Link from "next/link"; import AdSlot from "@/components/AdSlot";
export default function Pricing(){return <main className="wrap"><h1 className="h1 text-center">Pricing</h1>
 <div className="grid md:grid-cols-2 gap-5 mt-10 max-w-3xl mx-auto">
 <div className="card"><h2 className="text-2xl font-black">Free</h2><p className="text-4xl font-black mt-3">$0</p>
 <ul className="muted grid gap-2 mt-4"><li>50 signup credits</li><li>10 daily reward credits</li><li>Demo Studio access</li><li>Generation history</li><li>Supported by ads</li></ul>
 <Link className="btn mt-6" href="/signup">Start Free</Link></div>
 <div className="card border-fuchsia-400/40"><h2 className="text-2xl font-black">Premium</h2><p className="text-4xl font-black mt-3">$2.99<span className="text-base muted">/month</span></p>
 <ul className="muted grid gap-2 mt-4"><li>Monthly credits</li><li>Premium models when available</li><li>Ad-free experience</li></ul>
 <button disabled className="btn-ghost mt-6 opacity-60">Coming Soon</button></div></div>
 <div className="mt-8 max-w-3xl mx-auto"><AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_PRICING}/></div></main>}

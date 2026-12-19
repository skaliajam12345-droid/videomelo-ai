"use client"; import Link from "next/link"; import {useEffect,useState} from "react"; import {getSupabase,ADMIN_EMAIL} from "@/lib/supabase/client";
const links=[["Home","/"],["Studio","/studio"],["Pricing","/pricing"],["Dashboard","/dashboard"],["My Videos","/my-videos"],["Wallet","/wallet"],["Store","/store"],["Affiliate","/affiliate"]];
export default function Nav(){const [email,setEmail]=useState<string|null>(null);
 useEffect(()=>{const s=getSupabase(); if(!s)return; s.auth.getUser().then(({data})=>setEmail(data.user?.email??null));
  const {data}=s.auth.onAuthStateChange((_e,session)=>setEmail(session?.user?.email??null)); return ()=>data.subscription.unsubscribe();},[]);
 return <header className="sticky top-0 z-40 backdrop-blur bg-[#070b1f]/85 border-b border-white/10">
  <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
   <Link href="/" className="font-black text-lg">▶ VideoMelo <span className="text-fuchsia-400">AI</span></Link>
   <nav className="hidden md:flex gap-4 text-sm text-slate-300">{links.map(([l,h])=><Link key={h} href={h} className="hover:text-white">{l}</Link>)}
   {email?.toLowerCase()===ADMIN_EMAIL&&<Link href="/admin" className="text-amber-300">★ Admin</Link>}</nav>
   {email?<button className="btn-ghost" onClick={async()=>{await getSupabase()?.auth.signOut();location.href="/";}}>Logout</button>
   :<div className="flex gap-2"><Link className="btn-ghost" href="/login">Login</Link><Link className="btn" href="/signup">Start Free</Link></div>}
  </div>
  <nav className="md:hidden flex gap-4 px-4 pb-3 text-sm overflow-x-auto text-slate-300">{links.map(([l,h])=><Link key={h} href={h}>{l}</Link>)}
  {email?.toLowerCase()===ADMIN_EMAIL&&<Link href="/admin" className="text-amber-300">★ Admin</Link>}</nav></header>}

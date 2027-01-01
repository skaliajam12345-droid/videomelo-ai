"use client"; import Link from "next/link"; import {useEffect,useState} from "react"; import {getSupabase,ADMIN_EMAIL} from "@/lib/supabase/client";
const links=[["Home","/"],["Studio","/studio"],["Workspace","/workspace"],["AI Editor","/editor"],["Free Video","/free-generator"],["Pricing","/pricing"],["Dashboard","/dashboard"],["My Videos","/my-videos"],["Wallet","/wallet"],["Store","/store"],["Affiliate","/affiliate"]];
export default function Nav(){const [email,setEmail]=useState<string|null>(null),[open,setOpen]=useState(false);
 useEffect(()=>{const s=getSupabase(); if(!s)return; s.auth.getUser().then(({data})=>setEmail(data.user?.email??null));
  const {data}=s.auth.onAuthStateChange((_e,session)=>setEmail(session?.user?.email??null)); return ()=>data.subscription.unsubscribe();},[]);
 const isAdmin=email?.toLowerCase()===ADMIN_EMAIL;
 return <header className="sticky top-0 z-40 backdrop-blur bg-[#0b0b0f]/90 border-b border-white/10">
  <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
   <Link href="/" className="font-black text-lg shrink-0" onClick={()=>setOpen(false)}>▶ VideoMelo <span className="text-fuchsia-400">AI</span></Link>
   <nav className="hidden md:flex gap-4 text-sm text-slate-300">{links.map(([l,h])=><Link key={h} href={h} className="hover:text-white py-2">{l}</Link>)}
   {isAdmin&&<Link href="/admin" className="text-amber-300 py-2">★ Admin</Link>}</nav>
   <div className="flex items-center gap-2 shrink-0">
   {email?<button className="btn-ghost hidden sm:inline-flex" onClick={async()=>{await getSupabase()?.auth.signOut();location.href="/";}}>Logout</button>
   :<><Link className="btn-ghost hidden sm:inline-flex" href="/login">Login</Link><Link className="btn" href="/signup">Start Free</Link></>}
   <button className="btn-ghost md:hidden !px-3" aria-expanded={open} aria-label="Toggle navigation menu"
    onClick={()=>setOpen(!open)}>{open?"✕":"☰"}</button></div>
  </div>
  {open&&<nav className="md:hidden border-t border-white/10 px-4 py-2 grid text-slate-200">
   {links.map(([l,h])=><Link key={h} href={h} className="py-3 border-b border-white/5" onClick={()=>setOpen(false)}>{l}</Link>)}
   {isAdmin&&<Link href="/admin" className="py-3 text-amber-300 border-b border-white/5" onClick={()=>setOpen(false)}>★ Admin</Link>}
   {email?<button className="text-left py-3" onClick={async()=>{await getSupabase()?.auth.signOut();location.href="/";}}>Logout</button>
   :<Link href="/login" className="py-3" onClick={()=>setOpen(false)}>Login</Link>}
  </nav>}</header>}

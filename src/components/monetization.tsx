"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import Link from "next/link";
import {getSupabase} from "@/lib/supabase/client";

export const money=(cents:number,currency="USD")=>
 new Intl.NumberFormat("en",{style:"currency",currency}).format((cents||0)/100);

const DEFAULT_PLANS=[
 {slug:"free",name:"Free",price_cents:0,currency:"USD",credits_per_month:0,ad_free:false,
  features:["50 signup credits","10 daily reward credits","Basic platform access","Supported by ads"]},
 {slug:"basic",name:"Basic",price_cents:299,currency:"USD",credits_per_month:300,ad_free:false,
  features:["300 credits / month","Higher usage limits","Additional features","Fewer ads"]},
 {slug:"pro",name:"Pro",price_cents:699,currency:"USD",credits_per_month:1000,ad_free:true,
  features:["1000 credits / month","Priority generation when supported","Higher usage limits","Premium features","Ad-free"]}];
const DEFAULT_PACKAGES=[
 {id:"starter",name:"Starter",credits:100,bonus_credits:0,price_cents:199,currency:"USD"},
 {id:"creator",name:"Creator",credits:300,bonus_credits:30,price_cents:499,currency:"USD"},
 {id:"studio",name:"Studio",credits:1000,bonus_credits:200,price_cents:1299,currency:"USD"}];

async function checkout(kind:string,id:string,setMsg:(m:string)=>void){
 const s=getSupabase(); if(!s){setMsg("Connect Supabase first.");return;}
 const {data:{session}}=await s.auth.getSession();
 if(!session){location.href="/login";return;}
 setMsg("Checking payment setup…");
 try{
  const r=await fetch("/api/payments/checkout",{method:"POST",
   headers:{"content-type":"application/json",authorization:`Bearer ${session.access_token}`},
   body:JSON.stringify({kind,id})});
  const j=await r.json().catch(()=>({}));
  if(j.url) location.href=j.url;
  else setMsg(j.message||"Payments are not configured yet. No charge was made.");
 }catch{setMsg("Checkout unavailable. No charge was made.");}
}

export function MembershipPlans(){
 const [plans,setPlans]=useState<any[]>(DEFAULT_PLANS),[msg,setMsg]=useState("");
 useEffect(()=>{const s=getSupabase(); if(!s)return;
  s.from("membership_plans").select("*").eq("enabled",true).order("sort")
   .then(({data})=>{if(data?.length)setPlans(data);});},[]);
 return <><div className="grid md:grid-cols-3 gap-5 mt-10">{plans.map(p=>
  <div className={`card ${p.slug==="pro"?"border-fuchsia-400/50":""}`} key={p.slug}>
   <h2 className="text-2xl font-black">{p.name}</h2>
   <p className="text-4xl font-black mt-3">{money(p.price_cents,p.currency)}
    {p.price_cents>0&&<span className="text-base muted">/month</span>}</p>
   <ul className="muted grid gap-2 mt-4">{(p.features||[]).map((f:string)=><li key={f}>✓ {f}</li>)}</ul>
   {p.slug==="free"?<Link className="btn mt-6" href="/signup">Start Free</Link>
    :<button className="btn mt-6 min-h-12" onClick={()=>checkout("membership",p.slug,setMsg)}>Upgrade to {p.name}</button>}
  </div>)}</div>
  {msg&&<p className="card mt-4 text-amber-200" role="status">{msg}</p>}
  <p className="muted text-sm mt-3">Paid plans activate only after server-verified payment. Until a payment provider is configured, checkout stays disabled and nothing is charged.</p></>;
}

export function CreditStore(){
 const [packs,setPacks]=useState<any[]>(DEFAULT_PACKAGES),[msg,setMsg]=useState("");
 useEffect(()=>{const s=getSupabase(); if(!s)return;
  s.from("credit_packages").select("*").eq("enabled",true).order("sort")
   .then(({data})=>{if(data?.length)setPacks(data);});},[]);
 return <><div className="grid sm:grid-cols-3 gap-4">{packs.map(p=>
  <div className="card text-center" key={p.id}>
   <h3 className="font-black text-xl">{p.name}</h3>
   <p className="text-4xl font-black mt-2">{p.credits+p.bonus_credits}</p>
   <p className="muted text-sm">credits{p.bonus_credits?` (incl. ${p.bonus_credits} bonus)`:""}</p>
   <p className="font-bold mt-2">{money(p.price_cents,p.currency)}</p>
   <button className="btn mt-4 min-h-12 w-full" onClick={()=>checkout("credit_sale",String(p.id),setMsg)}>Buy credits</button>
  </div>)}</div>
  {msg&&<p className="card mt-4 text-amber-200" role="status">{msg}</p>}
  <p className="muted text-sm mt-3">Credits are added automatically only after verified payment confirmation. Failed generation never deducts credits.</p></>;
}

const DEFAULT_AFFILIATES=[
 {id:"elevenlabs-partner",name:"ElevenLabs",category:"AI Voice",
  description:"Realistic AI voices in many languages, including Bengali and Hindi. We use it for our own videos.",
  tracking_url:"https://try.elevenlabs.io/4ewjbiw1jkld",logo_url:null}];

export function AffiliateMarketplace(){
 const [items,setItems]=useState<any[]>(DEFAULT_AFFILIATES),[loaded,setLoaded]=useState(false);
 useEffect(()=>{const s=getSupabase(); if(!s){setLoaded(true);return;}
  s.from("affiliate_products").select("*").eq("enabled",true).order("created_at",{ascending:false})
   .then(({data})=>{const db=data||[];
    const extra=DEFAULT_AFFILIATES.filter(d=>!db.some((p:any)=>
     String(p.name||"").toLowerCase()===d.name.toLowerCase()||p.tracking_url===d.tracking_url));
    setItems([...db,...extra]);setLoaded(true);});},[]);
 async function open(p:any){
  let url=""; try{const u=new URL(p.tracking_url); if(u.protocol==="https:")url=u.href;}catch{}
  if(!url)return;
  const s=getSupabase(); try{await s?.rpc("track_affiliate_click",{product:p.id});}catch{}
  window.open(url,"_blank","noopener,noreferrer");
 }
 return <><p className="muted text-sm">Affiliate disclosure: links below may earn VideoMelo AI a commission at no extra cost to you. <Link className="underline" href="/affiliate-disclosure">Read disclosure</Link></p>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">{items.map(p=>
   <div className="card" key={p.id}>
    {p.logo_url&&<img src={p.logo_url} alt="" className="h-12 object-contain mb-3"/>}
    <h3 className="font-black">{p.name}</h3>
    {p.category&&<p className="text-xs text-fuchsia-300 mt-1">{p.category}</p>}
    <p className="muted text-sm mt-2">{p.description}</p>
    <button className="btn mt-4 min-h-12" onClick={()=>open(p)}>Visit partner ↗</button>
   </div>)}</div>
  {loaded&&items.length===0&&<p className="muted mt-4">No affiliate partners yet — the owner can add them in Admin.</p>}</>;
}

export function SponsoredSlot(){
 const [ad,setAd]=useState<any>(null),seen=useRef(false);
 useEffect(()=>{const s=getSupabase(); if(!s)return;
  s.from("sponsored_campaigns").select("*").eq("status","approved")
   .order("created_at",{ascending:false}).limit(1)
   .then(({data})=>{const a=data?.[0]; if(!a)return; setAd(a);
    if(!seen.current){seen.current=true; s.rpc("track_sponsored",{campaign:a.id,event:"impression"}).then(()=>{},()=>{});}});},[]);
 if(!ad)return null;
 return <aside aria-label="Sponsored" className="card mt-8 overflow-hidden">
  <div className="text-[10px] uppercase tracking-widest text-amber-300">Sponsored · {ad.sponsor_name}</div>
  {ad.image_url&&<img src={ad.image_url} alt="" className="w-full max-h-56 object-cover rounded-xl mt-3"/>}
  <h3 className="font-black text-xl mt-3">{ad.title}</h3>
  <p className="muted text-sm mt-1">{ad.description}</p>
  <a className="btn mt-4" href={ad.destination_url} target="_blank" rel="noopener noreferrer sponsored"
   onClick={()=>{getSupabase()?.rpc("track_sponsored",{campaign:ad.id,event:"click"}).then(()=>{},()=>{});}}>Learn more ↗</a>
 </aside>;
}

export function ReferralCard(){
 const [code,setCode]=useState(""),[stats,setStats]=useState({total:0,rewarded:0}),[msg,setMsg]=useState("");
 const load=useCallback(async()=>{
  const s=getSupabase(); if(!s)return;
  const {data:{user}}=await s.auth.getUser(); if(!user)return;
  s.rpc("claim_referral_reward").then(()=>{},()=>{});
  const [{data:p},{data:ev}]=await Promise.all([
   s.from("profiles").select("referral_code").eq("id",user.id).maybeSingle(),
   s.from("referral_events").select("status").eq("referrer_id",user.id)]);
  setCode(p?.referral_code||"");
  setStats({total:ev?.length||0,rewarded:(ev||[]).filter((e:any)=>e.status==="rewarded").length});
 },[]);
 useEffect(()=>{load();},[load]);
 if(!code)return null;
 const link=`${location.origin}/signup?ref=${code}`;
 return <div className="card mt-6"><b>Invite friends, earn credits</b>
  <p className="muted text-sm mt-1">You and your friend each get the referral reward after their email is verified. {stats.total} signups · {stats.rewarded} rewarded.</p>
  <div className="flex gap-2 flex-wrap mt-3">
   <input readOnly className="input !mt-0 flex-1 min-w-52" value={link}/>
   <button className="btn min-h-12" onClick={async()=>{await navigator.clipboard.writeText(link);setMsg("Referral link copied!");}}>Copy link</button>
  </div>{msg&&<p className="text-emerald-300 text-sm mt-2">{msg}</p>}</div>;
}

export function CookieConsent(){
 const [show,setShow]=useState(false);
 useEffect(()=>{const r=new URLSearchParams(location.search).get("ref"); if(r)localStorage.setItem("vm-ref",r); if(!localStorage.getItem("vm-cookie-consent"))setShow(true);},[]);
 if(!show)return null;
 const choose=(v:string)=>{localStorage.setItem("vm-cookie-consent",v);setShow(false);location.reload();};
 return <div className="fixed bottom-24 left-3 right-3 sm:bottom-3 sm:left-auto sm:max-w-sm z-[9999] card shadow-2xl" role="dialog" aria-label="Cookie consent">
  <b>Cookies</b><p className="muted text-sm mt-1">Essential cookies keep you logged in. Advertising cookies load only after AdSense approval and your consent. <Link className="underline" href="/cookie">Cookie Policy</Link></p>
  <div className="flex gap-2 mt-3">
   <button className="btn min-h-11" onClick={()=>choose("accepted")}>Accept</button>
   <button className="btn-ghost min-h-11" onClick={()=>choose("declined")}>Decline ads cookies</button>
  </div></div>;
}

export function LegalPage({slug,title,fallback}:{slug:string;title:string;fallback:string}){
 const [body,setBody]=useState(fallback),[heading,setHeading]=useState(title);
 useEffect(()=>{const s=getSupabase(); if(!s)return;
  s.from("legal_pages").select("title,body").eq("slug",slug).maybeSingle()
   .then(({data})=>{if(data){setHeading(data.title);setBody(data.body);}});},[slug]);
 return <main className="wrap max-w-3xl"><h1 className="h1">{heading}</h1>
  <div className="grid gap-4 mt-8 muted">{body.split(/\n+/).map((p,i)=>{
   if(p.startsWith("## "))return <h2 key={i} className="text-2xl font-bold text-white mt-4">{p.slice(3)}</h2>;
   if(p.startsWith("| "))return <div key={i} className="grid grid-cols-3 gap-3 border-b border-white/10 pb-2 text-sm">{p.slice(2).split(" | ").map((c,j)=><span key={j} className={i===0||c==="Type"?"font-bold text-white":""}>{c}</span>)}</div>;
   if(p.startsWith("- "))return <p key={i} className="pl-4">• {p.slice(2)}</p>;
   return <p key={i}>{p}</p>;})}
  <p className="text-sm">Last updated: 30 December 2026 · Operator: VideoMelo AI · <Link className="underline" href="/contact">Contact</Link></p></div></main>;
}

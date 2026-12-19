"use client"; import {useEffect,useState} from "react";
import {getSupabase} from "@/lib/supabase/client";
// AdSense-ready placement. Ads load ONLY when admin config enabled (DB or env),
// valid publisher ID + slot exist, cookie consent accepted, viewer not ad-free premium.
// Never place in Studio; never encourage clicks.
export default function AdSlot({slot,label="Advertisement",placement="content"}:
 {slot?:string;label?:string;placement?:string}){
 const [cfg,setCfg]=useState<{enabled:boolean;client?:string;slot?:string}|null>(null);
 const [adFree,setAdFree]=useState(false);
 useEffect(()=>{
  let enabled=process.env.NEXT_PUBLIC_ADS_ENABLED==="true";
  let client=process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const s=getSupabase();
  (async()=>{
   if(s){
    const {data}=await s.from("monetization_settings").select("config").eq("id",1).maybeSingle();
    const a=data?.config?.adsense;
    if(a){enabled=!!a.enabled&&(a.placements?.[placement]!==false);client=a.publisher_id||client;}
    const {data:{user}}=await s.auth.getUser();
    if(user){
     const {data:p}=await s.from("profiles").select("membership_plan,membership_expires_at").eq("id",user.id).maybeSingle();
     if(p?.membership_plan==="pro"&&(!p.membership_expires_at||new Date(p.membership_expires_at)>new Date()))setAdFree(true);
    }
   }
   setCfg({enabled,client,slot});
  })();
 },[placement,slot]);
 useEffect(()=>{
  if(!cfg?.enabled||!cfg.client||!cfg.slot||adFree)return;
  if(localStorage.getItem("vm-cookie-consent")!=="accepted")return;
  const id="adsense-script";
  if(!document.getElementById(id)){const sc=document.createElement("script");sc.id=id;sc.async=true;
   sc.crossOrigin="anonymous";
   sc.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.client}`;
   document.head.appendChild(sc);}
  try{((window as any).adsbygoogle=(window as any).adsbygoogle||[]).push({});}catch{}
 },[cfg,adFree]);
 if(adFree)return null;
 if(!cfg||!cfg.enabled)
  return <aside aria-label={label} className="card text-center text-xs text-slate-500 py-6">{label} · AdSense approval pending</aside>;
 if(!cfg.client||!cfg.slot)return null;
 if(typeof window!=="undefined"&&localStorage.getItem("vm-cookie-consent")!=="accepted")
  return <aside aria-label={label} className="card text-center text-xs text-slate-500 py-6">{label} · accept cookies to enable ads</aside>;
 return <aside aria-label={label} className="card text-center overflow-hidden">
  <div className="text-[10px] text-slate-500 mb-1">{label}</div>
  <ins className="adsbygoogle" style={{display:"block"}} data-ad-client={cfg.client}
   data-ad-slot={cfg.slot} data-ad-format="auto" data-full-width-responsive="true"/></aside>;
}

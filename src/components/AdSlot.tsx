"use client"; import {useEffect} from "react";
export default function AdSlot({slot,label="Advertisement"}:{slot?:string;label?:string}){
 const enabled=process.env.NEXT_PUBLIC_ADS_ENABLED==="true"; const client=process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
 useEffect(()=>{if(!enabled||!client||!slot)return; const id="adsense-script";
  if(!document.getElementById(id)){const s=document.createElement("script");s.id=id;s.async=true;s.crossOrigin="anonymous";
   s.src=`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;document.head.appendChild(s);}
  try{((window as any).adsbygoogle=(window as any).adsbygoogle||[]).push({});}catch{}},[enabled,client,slot]);
 if(!enabled) return <aside aria-label={label} className="card text-center text-xs text-slate-500 py-6">{label} · AdSense approval pending</aside>;
 if(!client||!slot) return null;
 return <aside aria-label={label} className="card text-center overflow-hidden"><div className="text-[10px] text-slate-500 mb-1">{label}</div>
  <ins className="adsbygoogle" style={{display:"block"}} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"/></aside>}

"use client"; import {useEffect,useState} from "react"; import {getSupabase} from "@/lib/supabase/client";
// Admin-only indicator: shows whether the Shotstack sandbox key + service
// role are configured on the server. Never displays any key value.
export default function ProviderStatus(){const [s,setS]=useState<any>(null);
 useEffect(()=>{(async()=>{const sb=getSupabase(); if(!sb)return;
  const {data:{session}}=await sb.auth.getSession(); if(!session)return;
  const r=await fetch("/api/video/config",
   {headers:{Authorization:"Bearer "+session.access_token}});
  if(r.ok)setS(await r.json());})();},[]);
 if(!s?.admin)return null;
 const row=(l:string,v:any)=><div className="flex justify-between gap-3" key={l}>
  <span className="muted">{l}</span><b>{String(v)}</b></div>;
 return <div className="card mt-4"><b>AI Video Provider — Shotstack</b>
  <div className="grid gap-1 mt-3 text-sm">
   {row("Environment",s.environment)}
   {row("Sandbox API key configured",s.configured?"Yes":"No — generation off")}
   {row("Supabase service role configured",s.serviceRoleConfigured?"Yes":"No")}
   {row("Text model",s.textModel)}{row("Image model",s.imageModel)}
   {row("Max Shotstack credits / generation",s.maxProviderCreditsPerGeneration)}
   {row("VideoMelo credits / generation",s.userCreditCost)}
  </div>
  <p className="muted text-sm mt-3">Production (v1) is never called from this code.
  Set SHOTSTACK_API_KEY (stage key) + SUPABASE_SERVICE_ROLE_KEY in Vercel env, then redeploy.</p></div>}

"use client"; import {useEffect,useState} from "react"; import {getSupabase,ADMIN_EMAIL} from "@/lib/supabase/client"; import AdSlot from "./AdSlot";
export default function UserData({kind}:{kind:"dashboard"|"wallet"|"videos"|"admin"}){
 const [msg,setMsg]=useState("Loading…"),[rows,setRows]=useState<any[]>([]),[balance,setBalance]=useState<number|null>(null),[email,setEmail]=useState("");
 useEffect(()=>{(async()=>{const s=getSupabase(); if(!s){setMsg("Connect Supabase env vars to load live data.");return;}
  const {data:{user}}=await s.auth.getUser(); if(!user){setMsg("Please login first.");return;} setEmail(user.email||"");
  if(kind==="admin"&&user.email?.toLowerCase()!==ADMIN_EMAIL){setMsg("Admin only.");return;}
  if(kind==="wallet"||kind==="dashboard"){const {data}=await s.from("credit_wallets").select("balance").eq("user_id",user.id).single(); setBalance(data?.balance??0);}
  const table=kind==="videos"||kind==="dashboard"?"video_generations":kind==="wallet"?"credit_transactions":"profiles";
  let q=s.from(table).select("*").order("created_at",{ascending:false}).limit(50);
  if(kind!=="admin") q=q.eq("user_id",user.id);
  const {data,error}=await q; if(error)setMsg(error.message); else {setRows(data||[]);setMsg("");}
 })();},[kind]);
 const title={dashboard:"Dashboard",wallet:"Credit Wallet",videos:"My Videos",admin:"★ Owner Admin"}[kind];
 return <main className="wrap"><h1 className="h1">{title}</h1>{email&&<p className="muted mt-2">{email}</p>}
 {balance!==null&&<div className="card mt-6 max-w-sm"><div className="muted">Credit balance</div><div className="text-5xl font-black">{balance}</div></div>}
 {kind==="admin"&&<div className="grid md:grid-cols-3 gap-4 mt-6">
  <div className="card"><b>Users</b><p className="muted">{rows.length} listed below</p></div>
  <div className="card"><b>Monetization</b><p className="muted">Ads controlled by NEXT_PUBLIC_ADS_ENABLED + AdSense IDs in Vercel env. Never encourage ad clicks.</p></div>
  <div className="card"><b>Revenue analytics</b><p className="muted">Record AdSense figures in ad_revenue table; page_views stores aggregate counts only.</p></div></div>}
 {msg&&<p className="card mt-6 text-amber-200">{msg}</p>}
 <div className="grid gap-3 mt-6">{rows.map((r,i)=><div className="card text-sm" key={r.id||i}>
  <b>{r.prompt||r.type||r.email||r.status||"Record"}</b>
  <p className="muted">{[r.status,r.aspect_ratio,r.amount!==undefined?`amount ${r.amount}`:"",r.created_at?new Date(r.created_at).toLocaleString():""].filter(Boolean).join(" · ")}</p></div>)}
 {!msg&&rows.length===0&&<p className="muted">Nothing here yet.</p>}</div>
 {kind!=="admin"&&<div className="mt-8"><AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT}/></div>}</main>}

"use client"; import {useEffect,useRef,useState} from "react"; import {getSupabase} from "@/lib/supabase/client";
export default function Studio(){const [tab,setTab]=useState<"text"|"image">("text"),[prompt,setPrompt]=useState(""),[neg,setNeg]=useState(""),
 [duration,setDuration]=useState(5),[ratio,setRatio]=useState("9:16"),[img,setImg]=useState<string|null>(null),[imageUrl,setImageUrl]=useState(""),
 [msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[progress,setProgress]=useState(0),
 [configured,setConfigured]=useState(false),[quote,setQuote]=useState<any>(null),[videoUrl,setVideoUrl]=useState<string|null>(null);
 const idem=useRef<string>("");
 useEffect(()=>{fetch("/api/video/config").then(r=>r.json()).then(d=>setConfigured(Boolean(d.configured))).catch(()=>{});},[]);
 function enhance(){if(prompt) setPrompt(prompt.replace(/\.*$/,"")+", cinematic lighting, smooth motion, high quality, kid-friendly");}
 async function token(){const s=getSupabase(); if(!s)return null;
  const {data:{session}}=await s.auth.getSession(); return session?.access_token||null;}
 async function api(path:string,init?:RequestInit){const t=await token();
  if(!t)throw new Error("Login first.");
  const r=await fetch(path,{...init,headers:{"Content-Type":"application/json",Authorization:"Bearer "+t}});
  const d=await r.json().catch(()=>({})); if(!r.ok)throw new Error(d.message||"Request failed"); return d;}
 const payload=()=>({mode:tab,prompt,negativePrompt:neg,duration,ratio,imageUrl:imageUrl.trim()});
 async function getQuote(){if(busy)return; setBusy(true);setQuote(null);setVideoUrl(null);
  try{const d=await api("/api/video/quote",{method:"POST",body:JSON.stringify(payload())});
   setQuote(d); idem.current=crypto.randomUUID();
   setMsg(d.demo?d.message:`Estimated cost: ${d.providerCredits} Shotstack sandbox credits + ${d.userCreditCost} VideoMelo credits.${d.withinCap?"":" This exceeds the safety cap ("+d.maxProviderCredits+") — shorten the video."} Confirm to generate.`);}
  catch(e:any){setMsg(e.message);} setBusy(false);}
 async function poll(id:string){for(let i=0;i<60;i++){
   const d=await api("/api/video/status?id="+encodeURIComponent(id));
   const g=d.generation; setProgress(Math.min(95,30+i*2));
   if(g.status==="done"){setProgress(100);setVideoUrl(g.video_url);
    setMsg("Video ready! Saved in My Videos — preview/download below.");return;}
   if(g.status==="failed"){setProgress(0);
    setMsg("Generation failed — your VideoMelo credits were refunded. "+(g.error||""));return;}
   setMsg("Generating in Shotstack sandbox… status: "+g.status);
   await new Promise(r=>setTimeout(r,Math.max(3,(d.retryAfter||5))*1000));}
  setMsg("Still generating — check My Videos in a few minutes.");}
 async function generateReal(){if(busy||!quote?.withinCap)return; setBusy(true);setProgress(20);
  try{const d=await api("/api/video/generate",{method:"POST",
    body:JSON.stringify({...payload(),confirm:true,idempotencyKey:idem.current})});
   setQuote(null); const g=d.generation;
   if(g.status==="done"){setProgress(100);setVideoUrl(g.video_url);setMsg("Video ready! Saved in My Videos.");}
   else await poll(g.id);}
  catch(e:any){setProgress(0);setMsg(e.message);} setBusy(false);}
 async function generateDemo(){if(busy)return; setBusy(true);setProgress(15);setMsg("Preparing demo project…"); const s=getSupabase();
  if(!prompt.trim()){setMsg("Write a prompt first.");setBusy(false);setProgress(0);return;}
  if(!s){setProgress(100);setMsg("Demo project ready locally. Connect Supabase env vars to save it. 0 credits charged.");setBusy(false);return;}
  const {data:{user}}=await s.auth.getUser(); if(!user){setMsg("Login first to save your demo project.");setBusy(false);setProgress(0);return;} setProgress(60);
  const {error}=await s.from("video_generations").insert({user_id:user.id,prompt,negative_prompt:neg,mode:tab,model:"demo",duration_seconds:duration,aspect_ratio:ratio,status:"demo",credits_charged:0});
  setProgress(error?0:100);setMsg(error?error.message:"Demo project saved. 0 credits charged. No fake video generated.");setBusy(false);}
 return <main className="wrap max-w-3xl"><h1 className="h1">AI Studio</h1>
 {configured
  ?<p className="mt-3 inline-block bg-emerald-400/15 text-emerald-200 px-3 py-1 rounded-full text-sm font-bold">Shotstack SANDBOX connected — PixVerse V6, quote first, confirm before any charge</p>
  :<p className="mt-3 inline-block bg-amber-400/15 text-amber-200 px-3 py-1 rounded-full text-sm font-bold">DEMO MODE — real provider not connected</p>}
 <div className="flex gap-2 mt-6"><button className={tab==="text"?"btn":"btn-ghost"} onClick={()=>setTab("text")}>Text to Video</button>
 <button className={tab==="image"?"btn":"btn-ghost"} onClick={()=>setTab("image")}>Image to Video</button></div>
 <div className="card grid gap-4 mt-4">
  {tab==="image"&&<><label>Public image URL (https, Shotstack fetches it)<input className="input" value={imageUrl} onChange={e=>setImageUrl(e.target.value)} placeholder="https://example.com/start-image.jpg"/></label>
  <label>Or preview a local image<input type="file" accept="image/*" className="input" onChange={e=>{const f=e.target.files?.[0]; if(f)setImg(URL.createObjectURL(f));}}/></label>
  {img&&<img src={img} alt="Uploaded preview" className="max-h-64 rounded-xl object-contain"/>}
  <p className="muted text-sm">The clip takes the shape of the start image; aspect ratio applies to text-to-video.</p></>}
  <label>{tab==="image"?"Motion prompt":"Prompt"}<textarea className="input" rows={4} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A cute bear and rabbit dancing in a fruit orchard…"/></label>
  <button className="btn-ghost w-fit" onClick={enhance}>Enhance prompt</button>
  <label>Negative prompt<input className="input" value={neg} onChange={e=>setNeg(e.target.value)} placeholder="blurry, distorted, text"/></label>
  <div className="grid sm:grid-cols-3 gap-3">
   <label>Model<select className="input" value={configured?"pixverse":"demo"} disabled>
    <option value="demo">Demo (no provider)</option><option value="pixverse">PixVerse V6 (Shotstack sandbox)</option></select></label>
   <label>Duration<select className="input" value={duration} onChange={e=>setDuration(+e.target.value)}>{[5,10,15].map(d=><option key={d} value={d}>{d}s</option>)}</select></label>
   <label>Aspect ratio<select className="input" value={ratio} onChange={e=>setRatio(e.target.value)}>{["9:16","16:9","1:1"].map(r=><option key={r}>{r}</option>)}</select></label>
  </div>
  {configured?<>
   {!quote?<button className="btn min-h-12" disabled={busy} onClick={getQuote}>{busy?"Quoting…":"Get free cost quote"}</button>
   :<div className="flex flex-wrap gap-2">
     <button className="btn min-h-12" disabled={busy||!quote.withinCap} onClick={generateReal}>{busy?"Generating…":`Confirm & generate (${quote.userCreditCost} credits)`}</button>
     <button className="btn-ghost min-h-12" disabled={busy} onClick={()=>{setQuote(null);setMsg("");}}>Cancel</button></div>}
   <button className="btn-ghost min-h-12" disabled={busy} onClick={generateDemo}>Save demo project instead (0 credits)</button></>
  :<button className="btn min-h-12" disabled={busy} onClick={generateDemo}>{busy?"Working…":"Generate (Demo)"}</button>}
  {busy||progress>0?<div aria-label="Generation progress"><div className="h-3 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all" style={{width:progress+"%"}}/></div><p className="muted text-sm mt-1">{progress}%</p></div>:null}
  {msg&&<p className="text-amber-200">{msg}</p>}
  {videoUrl&&<><video src={videoUrl} controls className="w-full max-h-96 rounded-xl"/>
   <a className="btn w-fit" href={videoUrl} download>Download video</a></>}
 </div></main>}

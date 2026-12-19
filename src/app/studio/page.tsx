"use client"; import {useState} from "react"; import {getSupabase} from "@/lib/supabase/client";
export default function Studio(){const [tab,setTab]=useState<"text"|"image">("text"),[prompt,setPrompt]=useState(""),[neg,setNeg]=useState(""),
 [duration,setDuration]=useState(10),[ratio,setRatio]=useState("9:16"),[model,setModel]=useState("demo"),[img,setImg]=useState<string|null>(null),[msg,setMsg]=useState("");
 function enhance(){if(prompt) setPrompt(prompt.replace(/\.*$/,"")+", cinematic lighting, smooth motion, high quality, kid-friendly");}
 async function generate(){const s=getSupabase(); if(!prompt.trim()){setMsg("Write a prompt first.");return;}
  if(!s){setMsg("Demo project ready locally. Connect Supabase env vars to save it. 0 credits charged.");return;}
  const {data:{user}}=await s.auth.getUser(); if(!user){setMsg("Login first to save your demo project.");return;}
  const {error}=await s.from("video_generations").insert({user_id:user.id,prompt,negative_prompt:neg,mode:tab,model,duration_seconds:duration,aspect_ratio:ratio,status:"demo",credits_charged:0});
  setMsg(error?error.message:"Demo project saved. 0 credits charged. No fake video generated.");}
 return <main className="wrap max-w-3xl"><h1 className="h1">AI Studio</h1>
 <p className="mt-3 inline-block bg-amber-400/15 text-amber-200 px-3 py-1 rounded-full text-sm font-bold">DEMO MODE — real provider not connected</p>
 <div className="flex gap-2 mt-6"><button className={tab==="text"?"btn":"btn-ghost"} onClick={()=>setTab("text")}>Text to Video</button>
 <button className={tab==="image"?"btn":"btn-ghost"} onClick={()=>setTab("image")}>Image to Video</button></div>
 <div className="card grid gap-4 mt-4">
  {tab==="image"&&<><label>Upload image<input type="file" accept="image/*" className="input" onChange={e=>{const f=e.target.files?.[0]; if(f)setImg(URL.createObjectURL(f));}}/></label>
  {img&&<img src={img} alt="Uploaded preview" className="max-h-64 rounded-xl object-contain"/>}</>}
  <label>{tab==="image"?"Motion prompt":"Prompt"}<textarea className="input" rows={4} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A cute bear and rabbit dancing in a fruit orchard…"/></label>
  <button className="btn-ghost w-fit" onClick={enhance}>Enhance prompt</button>
  <label>Negative prompt<input className="input" value={neg} onChange={e=>setNeg(e.target.value)} placeholder="blurry, distorted, text"/></label>
  <div className="grid sm:grid-cols-3 gap-3">
   <label>Model<select className="input" value={model} onChange={e=>setModel(e.target.value)}><option value="demo">Demo (no provider)</option></select></label>
   <label>Duration<select className="input" value={duration} onChange={e=>setDuration(+e.target.value)}>{[5,10,15].map(d=><option key={d} value={d}>{d}s</option>)}</select></label>
   <label>Aspect ratio<select className="input" value={ratio} onChange={e=>setRatio(e.target.value)}>{["9:16","16:9","1:1"].map(r=><option key={r}>{r}</option>)}</select></label>
  </div><button className="btn" onClick={generate}>Generate (Demo)</button>{msg&&<p className="text-amber-200">{msg}</p>}
 </div></main>}

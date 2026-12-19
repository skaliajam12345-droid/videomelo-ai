"use client"; import {useState} from "react"; import {getSupabase} from "@/lib/supabase/client"; import Link from "next/link";
export default function AuthForm({mode}:{mode:"login"|"signup"}){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault(); const s=getSupabase();
  if(!s){setMsg("Supabase env vars not set yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel.");return;}
  setBusy(true); const ref=new URLSearchParams(location.search).get("ref")||localStorage.getItem("vm-ref")||undefined; const r=mode==="signup"?await s.auth.signUp({email,password,options:{data:ref?{referral_code:ref}:{}}}):await s.auth.signInWithPassword({email,password}); setBusy(false);
  if(r.error) setMsg(r.error.message);
  else if(mode==="signup"&&!r.data.session) setMsg("Check your email to verify your account, then login.");
  else location.href="/dashboard";}
 return <main className="wrap max-w-md"><h1 className="h1">{mode==="signup"?"Create account":"Welcome back"}</h1>
  {mode==="signup"&&<p className="muted mb-4">Get 50 free signup credits + 10 daily reward credits.</p>}
  <form onSubmit={submit} className="card grid gap-3">
   <label>Email<input required type="email" className="input" value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label>Password<input required minLength={6} type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)}/></label>
   <button disabled={busy} className="btn">{busy?"Please wait…":mode==="signup"?"Sign up":"Login"}</button>
   {msg&&<p className="text-sm text-amber-200">{msg}</p>}
  </form>
  <p className="muted mt-4">{mode==="signup"?<>Already have an account? <Link className="text-fuchsia-300" href="/login">Login</Link></>:<>New here? <Link className="text-fuchsia-300" href="/signup">Sign up</Link></>}</p></main>}

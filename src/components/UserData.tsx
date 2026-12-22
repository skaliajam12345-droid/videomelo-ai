"use client";
import {useCallback,useEffect,useState} from "react";
import Link from "next/link";
import {getSupabase,ADMIN_EMAIL} from "@/lib/supabase/client";
import AdSlot from "./AdSlot";
import AdminMonetization from "./AdminMonetization";
import ProviderStatus from "./ProviderStatus";
import {ReferralCard,CreditStore,money} from "./monetization";

type Kind="dashboard"|"wallet"|"videos"|"admin"|"settings";
const fmt=(d?:string)=>d?new Date(d).toLocaleString():"";

export default function UserData({kind}:{kind:Kind}){
 const [msg,setMsg]=useState("Loading…"),[rows,setRows]=useState<any[]>([]),[tx,setTx]=useState<any[]>([]),
 [balance,setBalance]=useState<number|null>(null),[email,setEmail]=useState(""),[nextAt,setNextAt]=useState<string|null>(null),
 [claiming,setClaiming]=useState(false),[stats,setStats]=useState<any>(null),[users,setUsers]=useState<any[]>([]),
 [wallets,setWallets]=useState<Record<string,number>>({}),[search,setSearch]=useState(""),
 [password,setPassword]=useState(""),[payments,setPayments]=useState<any[]>([]),[membership,setMembership]=useState<any>(null),
 [adminTx,setAdminTx]=useState<any[]>([]),[txFilter,setTxFilter]=useState("all"),[busy,setBusy]=useState(""),
 [page,setPage]=useState(0),[totalUsers,setTotalUsers]=useState(0),[detail,setDetail]=useState<any>(null),
 [adj,setAdj]=useState({userId:"",amount:"",note:"",sign:1});

 const load=useCallback(async()=>{
  const s=getSupabase(); if(!s){setMsg("Connect Supabase env vars to load live data.");return;}
  const {data:{user}}=await s.auth.getUser(); if(!user){setMsg("Please login first.");return;}
  setEmail(user.email||""); s.rpc("touch_activity").then(()=>{},()=>{});
  if(kind==="admin"&&user.email?.toLowerCase()!==ADMIN_EMAIL){setMsg("Admin only.");return;}
  if(kind!=="admin"){
   const [{data:w},{data:p},{data:t},{data:v}]=await Promise.all([
    s.from("credit_wallets").select("balance").eq("user_id",user.id).maybeSingle(),
    s.from("profiles").select("last_daily_reward_at,is_blocked,membership_plan,membership_expires_at").eq("id",user.id).maybeSingle(),
    s.from("credit_transactions").select("*").eq("user_id",user.id).order("created_at",{ascending:false}).limit(50),
    s.from("video_generations").select("*").eq("user_id",user.id).order("created_at",{ascending:false}).limit(50)]);
   setBalance(w?.balance??0); setTx(t||[]); setRows(v||[]); setMembership(p); s.from("payment_transactions").select("*").eq("user_id",user.id).order("created_at",{ascending:false}).limit(50).then(({data})=>setPayments(data||[]),()=>{});
   if(p?.is_blocked) setMsg("Your account is suspended. Contact the owner.");
   else if(p?.last_daily_reward_at){const n=new Date(new Date(p.last_daily_reward_at).getTime()+864e5); setNextAt(n>new Date()?n.toISOString():null);}
   else setNextAt(null);
   if(kind!=="settings"&&!p?.is_blocked) setMsg("");
   return;
  }
  // admin — user list via security-definer RPC (migration 005): joins auth.users,
  // so no registered user can be hidden by a missing profile row or RLS.
  const [{data:st,error:stErr},{data:list,error:listErr},{data:atx}]=await Promise.all([
   s.rpc("admin_stats"),
   s.rpc("admin_list_users",{p_search:search,p_limit:20,p_offset:page*20}),
   s.from("credit_transactions").select("*").order("created_at",{ascending:false}).limit(200)]);
  setAdminTx(atx||[]); setStats(st);
  if(listErr||!list){
   // Fallback before migration 005 is run: direct read, but NEVER swallow the error.
   const {data:us,error:usErr}=await s.from("profiles").select("*")
    .order("created_at",{ascending:false}).limit(500);
   const {data:ws}=await s.from("credit_wallets").select("user_id,balance");
   const wm=Object.fromEntries((ws||[]).map((w:any)=>[w.user_id,w.balance]));
   setWallets(wm);
   const all=(us||[]).map((u:any)=>({...u,balance:wm[u.id]??0}))
    .filter((u:any)=>(u.email||"").toLowerCase().includes(search.toLowerCase()));
   setTotalUsers(all.length); setUsers(all.slice(page*20,page*20+20));
   setMsg(usErr?`User list error: ${usErr.message} — run migration 005_admin_users_fix.sql in Supabase.`
    :"Run migration 005_admin_users_fix.sql in Supabase SQL Editor for the full user list.");
  }else{
   setUsers(list.users||[]); setTotalUsers(list.total||0);
   setMsg(stErr?`Admin stats error: ${stErr.message}`:"");
  }
 },[kind,search,page]);
 useEffect(()=>{load();},[load]);

 async function claim(){
  const s=getSupabase(); if(!s||claiming)return; setClaiming(true);
  const {data,error}=await s.rpc("claim_daily_reward"); setClaiming(false);
  if(error){setMsg(error.message.includes("claim_daily_reward")||error.message.includes("function")?"Daily reward needs migration 002 — ask the owner to run it in Supabase.":error.message);return;}
  if(data?.claimed){setBalance(data.balance);setNextAt(data.next_at);setMsg("🎁 +10 daily credits claimed!");load();}
  else{setNextAt(data?.next_at||null);setMsg("Daily reward already claimed. Come back after 24 hours.");}
 }
 async function adjustForm(){
  const s=getSupabase(); const amt=Math.abs(parseInt(adj.amount||"0",10));
  const u=users.find(x=>x.id===adj.userId);
  if(!s||!u){setMsg("Select a user first.");return;}
  if(!amt){setMsg("Enter a credit amount.");return;}
  if(!adj.note.trim()){setMsg("A note is required for every credit adjustment.");return;}
  if(busy)return; setBusy("adjust");
  const {data,error}=await s.rpc("admin_adjust_credits",
   {target:u.id,delta:adj.sign*amt,reason:adj.note.trim(),p_idempotency_key:crypto.randomUUID()});
  setBusy("");
  if(error){setMsg(error.message);return;}
  setMsg(`${adj.sign>0?"Added":"Removed"} ${amt} credits for ${u.email}. New balance: ${data}.`);
  setAdj({...adj,amount:"",note:""}); load();
 }
 async function toggleBlock(u:any){
  const s=getSupabase(); if(!s)return;
  const {error}=await s.rpc("admin_set_blocked",{target:u.id,blocked:!u.is_blocked});
  setMsg(error?error.message:`${u.email} ${u.is_blocked?"activated":"suspended"}.`); if(!error)load();
 }
 async function changePassword(){
  const s=getSupabase(); if(!s||password.length<8){setMsg("Password must be at least 8 characters.");return;}
  const {error}=await s.auth.updateUser({password}); setPassword("");
  setMsg(error?error.message:"Password updated.");
 }

 const title={dashboard:"Dashboard",wallet:"Credit Wallet",videos:"My Videos",admin:"★ Owner Admin",settings:"Account Settings"}[kind];
 const filtered=users; const pageCount=Math.max(1,Math.ceil(totalUsers/20));
 const downloads=rows.filter(r=>r.video_url);

 return <main className="wrap"><h1 className="h1">{title}</h1>{email&&<p className="muted mt-2 break-all">{email}</p>}
 {msg&&<p className="card mt-6 text-amber-200" role="status">{msg}</p>}

 {(kind==="dashboard"||kind==="wallet")&&<div className="grid sm:grid-cols-2 gap-4 mt-6">
  <div className="card"><div className="muted">My Credits</div><div className="text-5xl font-black">{balance??"—"}</div>
   <p className="muted text-sm mt-2">50 signup credits · cost is quoted before every generation</p></div>
  <div className="card"><div className="muted">Daily Free Reward</div><div className="text-3xl font-black mt-1">+10 credits</div>
   {nextAt?<p className="muted text-sm mt-2">Next claim: {fmt(nextAt)}</p>:<p className="muted text-sm mt-2">Available now — once every 24 hours.</p>}
   <button className="btn mt-4 min-h-12" disabled={claiming||!!nextAt} onClick={claim}>{claiming?"Claiming…":nextAt?"Already claimed":"Claim 10 credits"}</button></div>
 </div>}

 {kind==="dashboard"&&<div className="flex gap-3 flex-wrap mt-6">
  <Link className="btn" href="/studio">Create video</Link><Link className="btn-ghost" href="/my-videos">My Generated Videos</Link>
  <Link className="btn-ghost" href="/wallet">Credit history</Link><Link className="btn-ghost" href="/settings">Account Settings</Link></div>}

 {kind==="settings"&&<div className="card grid gap-4 mt-6 max-w-lg">
  <p><b>Email:</b> <span className="break-all">{email}</span></p>
  <label>New password<input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password"/></label>
  <button className="btn min-h-12" onClick={changePassword}>Change password</button>
  <button className="btn-ghost min-h-12" onClick={async()=>{await getSupabase()?.auth.signOut();location.href="/";}}>Logout</button></div>}

 {kind==="admin"&&<>
  {stats&&<div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
   {[["Total registered users",stats.total_users],["Active users (7 days)",stats.active_users_7d],
     ["Total credits distributed",stats.credits_distributed],["Total videos generated",stats.total_videos],
     ["Videos today",stats.videos_today],["Signups today",stats.signups_today]].map(([l,v])=>
    <div className="card" key={l as string}><div className="muted text-sm">{l}</div><div className="text-4xl font-black">{v}</div></div>)}
  </div>}
  {stats?.daily_activity&&<div className="card mt-4"><b>Daily user activity (7 days)</b>
   <div className="grid gap-1 mt-3 text-sm">{stats.daily_activity.map((d:any)=>
    <div key={d.day} className="flex justify-between gap-3"><span className="muted">{d.day}</span><span>{d.signups} signups · {d.videos} videos</span></div>)}</div></div>}
  <ProviderStatus/><AdminMonetization/>
  <h2 className="h2">User Management ({totalUsers})</h2>
  <label className="block">Search users<input className="input" value={search}
   onChange={e=>{setSearch(e.target.value);setPage(0);}} placeholder="email…"/></label>
  <div className="card mt-4 grid gap-3"><b>Adjust user credits</b>
   <label className="text-sm">User<select className="input" value={adj.userId}
    onChange={e=>setAdj({...adj,userId:e.target.value})}>
    <option value="">Select user…</option>
    {users.map(u=><option key={u.id} value={u.id}>{u.email} ({u.balance??wallets[u.id]??0} credits)</option>)}
   </select></label>
   <div className="grid grid-cols-2 gap-2">
    <label className="text-sm">Action<select className="input" value={adj.sign}
     onChange={e=>setAdj({...adj,sign:parseInt(e.target.value)})}>
     <option value={1}>Add credits</option><option value={-1}>Deduct credits</option></select></label>
    <label className="text-sm">Amount<input inputMode="numeric" className="input" value={adj.amount}
     onChange={e=>setAdj({...adj,amount:e.target.value.replace(/[^0-9]/g,"")})} placeholder="0"/></label></div>
   <label className="text-sm">Note (required)<input className="input" value={adj.note}
    onChange={e=>setAdj({...adj,note:e.target.value})} placeholder="Why is this adjustment being made?"/></label>
   <button className="btn min-h-12" disabled={busy==="adjust"} onClick={adjustForm}>
    {busy==="adjust"?"Applying…":"Apply credit adjustment"}</button></div>
  <div className="grid gap-3 mt-4">{filtered.map(u=><div className="card text-sm" key={u.id}>
   <b className="break-all">{u.email}</b>
   <span className="muted block mt-1">{u.role} · {u.is_blocked?"SUSPENDED":"Active"} · {u.balance??wallets[u.id]??0} credits
    · {u.membership_plan||"free"} plan · joined {fmt(u.created_at)}
    {u.email_verified===false?" · email not verified":""}</span>
   <div className="flex gap-2 flex-wrap mt-3">
    <button className="btn-ghost min-h-11" onClick={()=>setAdj({...adj,userId:u.id})}>Select for credits</button>
    <button className="btn-ghost min-h-11" onClick={()=>setDetail(detail?.id===u.id?null:u)}>
     {detail?.id===u.id?"Hide details":"Details"}</button>
    <button className="btn-ghost min-h-11" onClick={()=>toggleBlock(u)}>{u.is_blocked?"Activate":"Suspend"}</button>
   </div>
   {detail?.id===u.id&&<div className="muted mt-3 grid gap-1 break-all">
    <span>User ID: {u.id}</span><span>Registered: {fmt(u.created_at)}</span>
    <span>Balance: {u.balance??wallets[u.id]??0} credits</span>
    <span>Status: {u.is_blocked?"Suspended":"Active"}</span>
    <span>Membership: {u.membership_plan||"free"}{u.membership_expires_at?` until ${fmt(u.membership_expires_at)}`:""}</span>
    <span>Last active: {fmt(u.last_active_at)||"—"}</span>
    <span>Last daily reward: {fmt(u.last_daily_reward_at)||"never"}</span>
    <span>Recent transactions: {adminTx.filter(t=>t.user_id===u.id).slice(0,5)
      .map(t=>`${t.type} ${t.amount>=0?"+":""}${t.amount}`).join(", ")||"none in latest 200"}</span>
   </div>}
  </div>)}
   {filtered.length===0&&!msg&&<p className="muted">No users match this search.</p>}</div>
  <div className="flex gap-2 items-center flex-wrap mt-4">
   <button className="btn-ghost min-h-11" disabled={page<=0} onClick={()=>setPage(page-1)}>← Previous</button>
   <span className="muted text-sm">Page {page+1} of {pageCount} · {totalUsers} users</span>
   <button className="btn-ghost min-h-11" disabled={page+1>=pageCount} onClick={()=>setPage(page+1)}>Next →</button></div>
  <h2 className="h2">Credit Transaction &amp; Daily Reward History</h2>
  <div className="flex gap-2 flex-wrap">
   {[["all","All"],["daily_reward","Daily rewards"],["admin_adjustment","Admin adjustments"],
     ["signup_bonus","Signup bonus"],["purchase","Purchases"]].map(([v,l])=>
    <button key={v} className={txFilter===v?"btn min-h-11":"btn-ghost min-h-11"}
     onClick={()=>setTxFilter(v)}>{l}</button>)}</div>
  <div className="grid gap-3 mt-4">
   {adminTx.filter(t=>txFilter==="all"||t.type===txFilter).map(t=>
    <div className="card text-sm flex justify-between gap-3" key={t.id}>
     <span><b>{t.type}</b><span className="muted block break-all">
      {users.find(u=>u.id===t.user_id)?.email||t.user_id} · {t.note||""} · {fmt(t.created_at)}</span></span>
     <b className={t.amount>=0?"text-emerald-300":"text-rose-300"}>{t.amount>=0?"+":""}{t.amount}</b></div>)}
   {adminTx.filter(t=>txFilter==="all"||t.type===txFilter).length===0&&
    <p className="muted">No transactions of this type yet.</p>}
  </div>
 </>}

 {(kind==="dashboard"||kind==="videos")&&<><h2 className="h2">{kind==="dashboard"?"Recent videos":"Video History"}</h2>
  <div className="grid gap-3">{rows.map(r=><div className="card text-sm" key={r.id}>
   <b>{r.prompt}</b><p className="muted">{r.status} · {r.aspect_ratio} · {r.duration_seconds}s · {r.credits_charged} credits · {fmt(r.created_at)}</p>
   {r.video_url?<><video src={r.video_url} controls className="mt-3 w-full max-h-80 rounded-xl"/>
    <a className="btn mt-3" href={r.video_url} download>Download video</a></>
   :<p className="muted mt-2">No rendered video for this entry yet, nothing to download.</p>}
  </div>)}{rows.length===0&&!msg&&<p className="muted">Nothing here yet. <Link className="underline" href="/studio">Open Studio</Link></p>}</div>
  <h2 className="h2">Download History</h2>
  {downloads.length?downloads.map(r=><div className="card text-sm mb-3" key={r.id}><b>{r.prompt}</b>
   <p className="muted">{fmt(r.created_at)}</p><a className="btn mt-2" href={r.video_url} download>Download again</a></div>)
  :<p className="muted">No downloadable videos yet. Create one in Studio or edit free in AI Editor.</p>}</>}

 {(kind==="dashboard"||kind==="wallet")&&<><h2 className="h2">Credit Transaction History</h2>
  <div className="grid gap-3">{tx.map(t=><div className="card text-sm flex justify-between gap-3" key={t.id}>
   <span><b>{t.type}</b><span className="muted block">{t.note||""} · {fmt(t.created_at)}</span></span>
   <b className={t.amount>=0?"text-emerald-300":"text-rose-300"}>{t.amount>=0?"+":""}{t.amount}</b></div>)}
  {tx.length===0&&!msg&&<p className="muted">No transactions yet.</p>}</div></>}

 {(kind==="dashboard"||kind==="wallet")&&<><div className="card mt-6"><b>Membership:</b> <span className="capitalize">{membership?.membership_plan||"free"}</span>{membership?.membership_expires_at&&<span className="muted"> · until {fmt(membership.membership_expires_at)}</span>} <a className="underline ml-2" href="/pricing">Plans</a></div><ReferralCard/>
  <h2 className="h2">Payment &amp; Purchase History</h2>
  <div className="grid gap-3">{payments.map(p=><div className="card text-sm flex justify-between gap-3" key={p.id}><span><b>{p.kind||"payment"}</b><span className="muted block">{p.status} · {p.provider||""} · {fmt(p.created_at)}</span></span><b>{money(Math.round((p.amount||0)*100),p.currency||"USD")}</b></div>)}
  {payments.length===0&&<p className="muted">No payments yet. Checkout activates after a payment provider is configured.</p>}</div></>}
  {kind==="wallet"&&<><h2 className="h2">Buy Credits</h2><CreditStore/></>}
  {kind!=="admin"&&<div className="mt-8"><AdSlot placement={kind==="dashboard"?"dashboard":"content"} slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT}/></div>}
 </main>;
}

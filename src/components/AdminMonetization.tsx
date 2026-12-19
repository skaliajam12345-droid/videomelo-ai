"use client";
import {useCallback,useEffect,useState} from "react";
import {getSupabase} from "@/lib/supabase/client";
import {money} from "./monetization";

const PLACEMENTS=["home","pricing","dashboard","content","store","affiliate"];
export default function AdminMonetization(){
 const [msg,setMsg]=useState(""),[rev,setRev]=useState<any>(null),[range,setRange]=useState(30),
 [plans,setPlans]=useState<any[]>([]),[packs,setPacks]=useState<any[]>([]),
 [aff,setAff]=useState<any[]>([]),[spon,setSpon]=useState<any[]>([]),
 [cfg,setCfg]=useState<any>(null),[legal,setLegal]=useState<any[]>([]),[legalSlug,setLegalSlug]=useState("privacy"),
 [newPack,setNewPack]=useState({name:"",credits:100,bonus_credits:0,price:1.99}),
 [newAff,setNewAff]=useState({name:"",description:"",logo_url:"",category:"",tracking_url:""}),
 [newSpon,setNewSpon]=useState({sponsor_name:"",title:"",description:"",destination_url:"",image_url:"",logo_url:""}),
 [entry,setEntry]=useState({source:"adsense",status:"estimated",amount:0,note:""});

 const load=useCallback(async()=>{
  const s=getSupabase(); if(!s)return;
  const from=new Date(Date.now()-range*864e5).toISOString();
  const [r,pl,pk,af,sp,st,lg]=await Promise.all([
   s.rpc("admin_revenue_stats",{p_from:from,p_to:new Date().toISOString()}),
   s.from("membership_plans").select("*").order("sort"),
   s.from("credit_packages").select("*").order("sort"),
   s.from("affiliate_products").select("*").order("created_at",{ascending:false}),
   s.from("sponsored_campaigns").select("*").order("created_at",{ascending:false}),
   s.from("monetization_settings").select("config").eq("id",1).maybeSingle(),
   s.from("legal_pages").select("*").order("slug")]);
  if(r.error) setMsg("Run migration 003_ultimate_monetization.sql in Supabase SQL Editor to enable monetization admin.");
  setRev(r.data); setPlans(pl.data||[]); setPacks(pk.data||[]); setAff(af.data||[]);
  setSpon(sp.data||[]); setCfg(st.data?.config||null); setLegal(lg.data||[]);
 },[range]);
 useEffect(()=>{load();},[load]);

 async function run(fn:()=>PromiseLike<{error:any}>,ok:string){
  const {error}=await fn(); setMsg(error?error.message:ok); if(!error)load();
 }
 const s=()=>getSupabase()!;
 async function exportCsv(){
  const {data}=await s().from("revenue_ledger").select("*").order("occurred_at",{ascending:false}).limit(1000);
  const rows=[["occurred_at","source","status","amount_cents","currency","reference","note"],
   ...(data||[]).map((r:any)=>[r.occurred_at,r.source,r.status,r.amount_cents,r.currency,r.reference||"",r.note||""])];
  const csv=rows.map(r=>r.map((c:any)=>`"${String(c).replaceAll('"','""')}"`).join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  a.download="videomelo-revenue.csv";a.click();
 }
 const legalPage=legal.find(l=>l.slug===legalSlug);

 return <section className="mt-10"><h2 className="h2">💰 Monetization Control Center</h2>
 {msg&&<p className="card text-amber-200" role="status">{msg}</p>}

 <div className="flex gap-2 flex-wrap items-center mt-4">
  <b>Revenue analytics</b>
  {[7,30,90].map(d=><button key={d} className={range===d?"btn min-h-11":"btn-ghost min-h-11"}
   onClick={()=>setRange(d)}>{d} days</button>)}
  <button className="btn-ghost min-h-11" onClick={exportCsv}>Export CSV</button></div>
 {rev&&<><div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
  {[["Total VERIFIED revenue",rev.total_verified_cents],["Membership (verified)",rev.membership_verified_cents],
    ["Credit sales (verified)",rev.credit_sales_verified_cents],["Affiliate (verified)",rev.affiliate_verified_cents],
    ["Sponsored (verified)",rev.sponsored_verified_cents],["AdSense ESTIMATED (not received)",rev.adsense_estimated_cents],
    ["Pending",rev.pending_cents],["Refunds",rev.refunds_cents]].map(([l,v])=>
   <div className="card" key={l as string}><div className="muted text-sm">{l}</div>
    <div className="text-3xl font-black">{money(v as number)}</div></div>)}
  <div className="card"><div className="muted text-sm">Credits purchased</div>
   <div className="text-3xl font-black">{rev.credits_purchased}</div></div></div>
  <p className="muted text-sm mt-2">Verified = server-confirmed payments / confirmed commissions only. AdSense figures are estimates until paid out — never mixed into verified totals. No fake revenue is generated.</p></>}

 <div className="card mt-6"><b>Record revenue (manual)</b>
  <p className="muted text-sm">Use for AdSense estimates, affiliate commissions and sponsored payments you have actually confirmed.</p>
  <div className="grid sm:grid-cols-4 gap-3 mt-3">
   <select className="input !mt-0" value={entry.source}
    onChange={e=>setEntry({...entry,source:e.target.value,status:e.target.value==="adsense"?"estimated":entry.status})}>
    <option value="adsense">AdSense</option><option value="affiliate">Affiliate</option>
    <option value="sponsored">Sponsored</option><option value="membership">Membership</option>
    <option value="credit_sale">Credit sale</option></select>
   <select className="input !mt-0" value={entry.status} disabled={entry.source==="adsense"}
    onChange={e=>setEntry({...entry,status:e.target.value})}>
    <option value="estimated">Estimated</option><option value="pending">Pending</option>
    <option value="verified">Verified (received)</option><option value="refunded">Refunded</option></select>
   <input type="number" step="0.01" className="input !mt-0" placeholder="Amount USD" value={entry.amount||""}
    onChange={e=>setEntry({...entry,amount:parseFloat(e.target.value)||0})}/>
   <input className="input !mt-0" placeholder="Note" value={entry.note}
    onChange={e=>setEntry({...entry,note:e.target.value})}/></div>
  <button className="btn mt-3 min-h-11" onClick={()=>run(()=>s().from("revenue_ledger").insert({
   source:entry.source,status:entry.source==="adsense"?"estimated":entry.status,
   amount_cents:Math.round(entry.amount*100),note:entry.note}),"Revenue recorded.")}>Record</button></div>

 {cfg&&<div className="card mt-6"><b>AdSense &amp; settings</b>
  <p className="muted text-sm">Enable only after Google approves the site. Publisher ID format: ca-pub-XXXXXXXXXXXXXXXX. Ads never load in Studio.</p>
  <label className="flex gap-2 items-center mt-3"><input type="checkbox" checked={!!cfg.adsense?.enabled}
   onChange={e=>setCfg({...cfg,adsense:{...cfg.adsense,enabled:e.target.checked}})}/> Ads enabled</label>
  <input className="input" placeholder="ca-pub-…" value={cfg.adsense?.publisher_id||""}
   onChange={e=>setCfg({...cfg,adsense:{...cfg.adsense,publisher_id:e.target.value.trim()}})}/>
  <div className="flex gap-3 flex-wrap mt-3">{PLACEMENTS.map(p=>
   <label key={p} className="flex gap-1 items-center text-sm"><input type="checkbox"
    checked={cfg.adsense?.placements?.[p]!==false}
    onChange={e=>setCfg({...cfg,adsense:{...cfg.adsense,placements:{...cfg.adsense?.placements,[p]:e.target.checked}}})}/>{p}</label>)}</div>
  <label className="block mt-3 text-sm">Referral reward credits (each side)
   <input type="number" className="input" value={cfg.referral_reward_credits??20}
    onChange={e=>setCfg({...cfg,referral_reward_credits:parseInt(e.target.value)||0})}/></label>
  <button className="btn mt-3 min-h-11" onClick={()=>run(()=>s().from("monetization_settings")
   .upsert({id:1,config:cfg,updated_at:new Date().toISOString()}),"Settings saved.")}>Save settings</button></div>}

 <h3 className="h2">Membership plans (Free / Basic / Pro)</h3>
 <div className="grid gap-3">{plans.map(p=><div className="card text-sm" key={p.slug}>
  <b>{p.name}</b> <span className="muted">({p.slug})</span>
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
   <label>Price $<input type="number" step="0.01" className="input" value={p.price_cents/100}
    onChange={e=>setPlans(plans.map(x=>x.slug===p.slug?{...x,price_cents:Math.round((parseFloat(e.target.value)||0)*100)}:x))}/></label>
   <label>Credits/mo<input type="number" className="input" value={p.credits_per_month}
    onChange={e=>setPlans(plans.map(x=>x.slug===p.slug?{...x,credits_per_month:parseInt(e.target.value)||0}:x))}/></label>
   <label>Days<input type="number" className="input" value={p.duration_days}
    onChange={e=>setPlans(plans.map(x=>x.slug===p.slug?{...x,duration_days:parseInt(e.target.value)||30}:x))}/></label>
   <label className="flex gap-2 items-end pb-2"><input type="checkbox" checked={p.enabled}
    onChange={e=>setPlans(plans.map(x=>x.slug===p.slug?{...x,enabled:e.target.checked}:x))}/>Enabled</label></div>
  <button className="btn mt-2 min-h-11" onClick={()=>run(()=>s().from("membership_plans")
   .update({price_cents:p.price_cents,credits_per_month:p.credits_per_month,duration_days:p.duration_days,enabled:p.enabled})
   .eq("slug",p.slug),`${p.name} saved.`)}>Save {p.name}</button></div>)}</div>

 <h3 className="h2">Credit packages</h3>
 <div className="grid gap-3">{packs.map(p=><div className="card text-sm flex flex-wrap gap-3 items-center" key={p.id}>
  <b>{p.name}</b><span className="muted">{p.credits}+{p.bonus_credits} credits · {money(p.price_cents,p.currency)} · {p.enabled?"enabled":"disabled"}</span>
  <button className="btn-ghost min-h-11" onClick={()=>run(()=>s().from("credit_packages")
   .update({enabled:!p.enabled}).eq("id",p.id),"Package updated.")}>{p.enabled?"Disable":"Enable"}</button>
  <button className="btn-ghost min-h-11" onClick={()=>run(()=>s().from("credit_packages").delete().eq("id",p.id),"Package deleted.")}>Delete</button>
 </div>)}
 <div className="card grid sm:grid-cols-5 gap-2">
  <input className="input !mt-0" placeholder="Name" value={newPack.name} onChange={e=>setNewPack({...newPack,name:e.target.value})}/>
  <input type="number" className="input !mt-0" placeholder="Credits" value={newPack.credits} onChange={e=>setNewPack({...newPack,credits:parseInt(e.target.value)||0})}/>
  <input type="number" className="input !mt-0" placeholder="Bonus" value={newPack.bonus_credits} onChange={e=>setNewPack({...newPack,bonus_credits:parseInt(e.target.value)||0})}/>
  <input type="number" step="0.01" className="input !mt-0" placeholder="Price $" value={newPack.price} onChange={e=>setNewPack({...newPack,price:parseFloat(e.target.value)||0})}/>
  <button className="btn min-h-11" onClick={()=>run(()=>s().from("credit_packages").insert({
   name:newPack.name,credits:newPack.credits,bonus_credits:newPack.bonus_credits,
   price_cents:Math.round(newPack.price*100)}),"Package added.")}>Add package</button></div></div>

 <h3 className="h2">Affiliate marketplace</h3>
 <div className="grid gap-3">{aff.map(p=><div className="card text-sm flex flex-wrap gap-3 items-center" key={p.id}>
  <b>{p.name}</b><span className="muted">{p.category} · {p.clicks} clicks · {p.enabled?"enabled":"disabled"}</span>
  <button className="btn-ghost min-h-11" onClick={()=>run(()=>s().from("affiliate_products")
   .update({enabled:!p.enabled}).eq("id",p.id),"Affiliate updated.")}>{p.enabled?"Disable":"Enable"}</button>
  <button className="btn-ghost min-h-11" onClick={()=>run(()=>s().from("affiliate_products").delete().eq("id",p.id),"Affiliate deleted.")}>Delete</button>
 </div>)}
 <div className="card grid sm:grid-cols-2 gap-2">
  {(["name","category","tracking_url","logo_url","description"] as const).map(k=>
   <input key={k} className="input !mt-0" placeholder={k.replace("_"," ")} value={(newAff as any)[k]}
    onChange={e=>setNewAff({...newAff,[k]:e.target.value})}/>)}
  <button className="btn min-h-11" onClick={()=>run(()=>s().from("affiliate_products").insert(newAff),"Affiliate added.")}>Add affiliate product</button>
 </div></div>

 <h3 className="h2">Sponsored campaigns</h3>
 <div className="grid gap-3">{spon.map(c=><div className="card text-sm" key={c.id}>
  <b>{c.title}</b> <span className="muted">· {c.sponsor_name} · {c.status} · {c.impressions} impressions · {c.clicks} clicks</span>
  <div className="flex gap-2 flex-wrap mt-2">{["approved","paused","rejected","removed"].map(st=>
   <button key={st} className="btn-ghost min-h-11" onClick={()=>run(()=>s().from("sponsored_campaigns")
    .update({status:st}).eq("id",c.id),`Campaign ${st}.`)}>{st}</button>)}</div></div>)}
 <div className="card grid sm:grid-cols-2 gap-2">
  {(["sponsor_name","title","destination_url","image_url","logo_url","description"] as const).map(k=>
   <input key={k} className="input !mt-0" placeholder={k.replace("_"," ")} value={(newSpon as any)[k]}
    onChange={e=>setNewSpon({...newSpon,[k]:e.target.value})}/>)}
  <button className="btn min-h-11" onClick={()=>run(()=>s().from("sponsored_campaigns")
   .insert({...newSpon,status:"pending"}),"Campaign added as pending — approve it to go live.")}>Add campaign</button>
 </div></div>

 <h3 className="h2">Legal pages (editable)</h3>
 <div className="card">
  <select className="input !mt-0" value={legalSlug} onChange={e=>setLegalSlug(e.target.value)}>
   {legal.map(l=><option key={l.slug} value={l.slug}>{l.title} (/{l.slug})</option>)}</select>
  {legalPage&&<><textarea className="input" rows={8} value={legalPage.body}
   onChange={e=>setLegal(legal.map(l=>l.slug===legalSlug?{...l,body:e.target.value}:l))}/>
  <button className="btn mt-3 min-h-11" onClick={()=>run(()=>s().from("legal_pages")
   .update({body:legalPage.body,updated_at:new Date().toISOString()}).eq("slug",legalSlug),"Legal page saved.")}>Save page</button></>}
 </div>
 </section>;
}

import {getAnonSupabase,getServiceSupabase} from "@/lib/supabase/server";

// Server-only Shotstack Create API client. SANDBOX ONLY by design: the base
// URL is hard-coded to /edit/stage, so a production (v1) call can never be
// made from this code path and paid billing is never enabled automatically.
// SHOTSTACK_API_KEY must be the *stage* key, set in Vercel env (server-only).
// Never import this file into client components.
export const SHOTSTACK_BASE="https://api.shotstack.io/edit/stage";
export const TEXT_MODEL="pixverse-v6-text-to-video";   // cheap default (~1.25 credits / 5s 720p)
export const IMAGE_MODEL="pixverse-v6-image-to-video";
export const RATIOS=["9:16","16:9","1:1"] as const;

export function shotstackConfigured(){return Boolean(process.env.SHOTSTACK_API_KEY);}
export function maxProviderCredits(){
 const n=Number(process.env.SHOTSTACK_MAX_CREDITS_PER_GENERATION||"2");
 return Number.isFinite(n)&&n>0?n:2;
}
export function userCreditCost(){
 const n=Number(process.env.VIDEOMELO_VIDEO_CREDIT_COST||"10");
 return Number.isFinite(n)&&n>=0?Math.floor(n):10;
}
export function providerStatus(){
 return {provider:"shotstack",environment:"stage (sandbox only)",
  configured:shotstackConfigured(),
  serviceRoleConfigured:Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  textModel:TEXT_MODEL,imageModel:IMAGE_MODEL,
  maxProviderCreditsPerGeneration:maxProviderCredits(),
  userCreditCost:userCreditCost()};
}

export type GenInput={mode:"text"|"image";prompt:string;negativePrompt?:string;
 duration:number;ratio:string;imageUrl?:string};
export function validateInput(b:any):{input?:GenInput;error?:string}{
 const mode=b?.mode==="image"?"image":"text";
 const prompt=String(b?.prompt||"").trim().slice(0,1000);
 if(!prompt)return {error:"Write a prompt first."};
 const duration=Math.floor(Number(b?.duration||5));
 if(![5,10,15].includes(duration))return {error:"Duration must be 5, 10 or 15 seconds."};
 const ratio=String(b?.ratio||"9:16");
 if(!(RATIOS as readonly string[]).includes(ratio))return {error:"Aspect ratio must be 9:16, 16:9 or 1:1."};
 let imageUrl:string|undefined;
 if(mode==="image"){
  imageUrl=String(b?.imageUrl||"").trim();
  // Shotstack fetches startSrc itself, so it must be a public https URL.
  if(!/^https:\/\/[^\s]+$/.test(imageUrl))
   return {error:"Image-to-video needs a publicly reachable https image URL."};
 }
 return {input:{mode,prompt,negativePrompt:String(b?.negativePrompt||"").trim().slice(0,300),
  duration,ratio,imageUrl}};
}
export function assetBody(i:GenInput){
 const options:Record<string,unknown>={resolution:"720p",generateAudio:false};
 if(i.mode==="text")options.aspectRatio=i.ratio; // image model takes shape from the image
 if(i.mode==="image")options.startSrc=i.imageUrl;
 return {asset:{type:"video",
   prompt:i.negativePrompt?`${i.prompt} Avoid: ${i.negativePrompt}`:i.prompt,
   model:i.mode==="image"?IMAGE_MODEL:TEXT_MODEL,options},
  length:i.duration};
}
async function call(path:string,init?:RequestInit){
 const key=process.env.SHOTSTACK_API_KEY;
 if(!key)throw new Error("SHOTSTACK_NOT_CONFIGURED");
 const res=await fetch(SHOTSTACK_BASE+path,{...init,
  headers:{"Content-Type":"application/json","x-api-key":key,...(init?.headers||{})},
  cache:"no-store"});
 const data=await res.json().catch(()=>({}));
 return {status:res.status,data,retryAfter:res.headers.get("retry-after")};
}
export async function quote(i:GenInput){
 const {status,data}=await call("/generate/quote",
  {method:"POST",body:JSON.stringify(assetBody(i))});
 if(status>=400)throw new Error(data?.message||data?.error||`Shotstack quote failed (${status})`);
 const credits=Number(data?.credits??data?.response?.credits);
 if(!Number.isFinite(credits))throw new Error("Shotstack quote returned no credit cost.");
 return {credits,ceiling:Boolean(data?.ceiling??data?.response?.ceiling)};
}
export async function generate(i:GenInput){
 const {status,data}=await call("/generate",
  {method:"POST",body:JSON.stringify(assetBody(i))});
 if(status>=400)throw new Error(data?.message||data?.error||`Shotstack generate failed (${status})`);
 const r=data?.response||data;
 return {id:String(r?.id||""),status:String(r?.status||"queued"),
  url:r?.url?String(r.url):null,error:r?.error?String(r.error):null};
}
export async function generationStatus(jobId:string){
 const {status,data,retryAfter}=await call(`/generate/${encodeURIComponent(jobId)}`);
 if(status>=400&&status!==202)
  throw new Error(data?.message||data?.error||`Shotstack status failed (${status})`);
 const r=data?.response||data;
 return {id:String(r?.id||jobId),status:String(r?.status||"processing"),
  url:r?.url?String(r.url):null,error:r?.error?String(r.error):null,
  retryAfter:retryAfter?Number(retryAfter):null};
}

// Authenticate the bearer token against Supabase Auth (server-side).
export async function requireUser(req:Request){
 const anon=getAnonSupabase();
 if(!anon)return {error:"Supabase not configured.",status:503 as const};
 const token=(req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
 if(!token)return {error:"Please login first.",status:401 as const};
 const {data:{user}}=await anon.auth.getUser(token);
 if(!user)return {error:"Please login first.",status:401 as const};
 return {user};
}
export function isAdminEmail(email?:string|null){
 const admin=(process.env.NEXT_PUBLIC_ADMIN_EMAIL||"skaliajam12345@gmail.com").toLowerCase();
 return Boolean(email)&&email!.toLowerCase()===admin;
}
export {getServiceSupabase};

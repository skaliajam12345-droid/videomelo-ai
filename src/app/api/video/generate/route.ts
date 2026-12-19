import {NextResponse} from "next/server";
import {validateInput,quote,generate,shotstackConfigured,maxProviderCredits,
 userCreditCost,requireUser,getServiceSupabase,TEXT_MODEL,IMAGE_MODEL} from "@/lib/shotstack";

// Real generation, sandbox only. Safety order: auth -> explicit confirm ->
// fresh free quote -> provider-credit cap -> atomic VideoMelo credit charge
// (idempotent) -> Shotstack generate. Any failure after charging refunds via
// fail_video_generation. No key / no service role = honest 503, demo fallback
// stays in the UI, nothing charged, no fake video.
export async function POST(req:Request){
 const auth=await requireUser(req);
 if(!("user" in auth)||!auth.user)
  return NextResponse.json({message:auth.error},{status:auth.status});
 const body=await req.json().catch(()=>({}));
 if(body.confirm!==true)
  return NextResponse.json({message:"Confirm the quoted cost before generating."},{status:400});
 const {input,error}=validateInput(body);
 if(error||!input)return NextResponse.json({message:error},{status:400});
 if(!shotstackConfigured())
  return NextResponse.json({configured:false,demo:true,
   message:"Shotstack sandbox key not configured yet — use Demo Mode. Nothing charged."},{status:503});
 const svc=getServiceSupabase();
 if(!svc)
  return NextResponse.json({message:"SUPABASE_SERVICE_ROLE_KEY not configured on the server. Nothing charged."},{status:503});
 // Rate limit: one active generation per user, max 5 in the last hour.
 const hourAgo=new Date(Date.now()-3600_000).toISOString();
 const {data:recent}=await svc.from("video_generations").select("id,status")
  .eq("user_id",auth.user.id).eq("provider","shotstack-stage")
  .gte("created_at",hourAgo);
 if((recent||[]).some(r=>["queued","processing","generating"].includes(r.status)))
  return NextResponse.json({message:"A generation is already in progress. Wait for it to finish."},{status:429});
 if((recent||[]).length>=5)
  return NextResponse.json({message:"Rate limit: max 5 generations per hour."},{status:429});
 let providerCredits:number;
 try{
  const q=await quote(input); // re-quote server-side; never trust client cost
  providerCredits=q.credits;
 }catch(e:any){
  return NextResponse.json({message:e?.message||"Quote failed. Nothing charged."},{status:502});
 }
 if(providerCredits>maxProviderCredits())
  return NextResponse.json({message:`Estimated Shotstack cost ${providerCredits} credits exceeds the safety cap of ${maxProviderCredits()}. Shorten the video or ask the owner to raise the cap. Nothing charged.`,
   providerCredits},{status:402});
 const idem=String(body.idempotencyKey||"").slice(0,100)||crypto.randomUUID();
 const {data:started,error:startErr}=await svc.rpc("start_video_generation",{
  p_user:auth.user.id,p_prompt:input.prompt,p_negative:input.negativePrompt||null,
  p_mode:input.mode,p_model:input.mode==="image"?IMAGE_MODEL:TEXT_MODEL,
  p_duration:input.duration,p_ratio:input.ratio,
  p_source_image:input.imageUrl||null,p_provider_credits:providerCredits,
  p_credits:userCreditCost(),p_idempotency_key:idem});
 if(startErr)
  return NextResponse.json({message:startErr.message.includes("Insufficient")
   ?"Insufficient VideoMelo credits. Nothing charged.":startErr.message},{status:402});
 const gen=started.generation;
 if(started.duplicate) // same idempotency key: return existing job, no re-charge/re-generate
  return NextResponse.json({generation:gen,duplicate:true,providerCredits});
 try{
  const job=await generate(input);
  const status=job.status==="done"&&job.url?"done":
   job.status==="failed"?"failed":"processing";
  if(status==="failed")throw new Error(job.error||"Shotstack generation failed.");
  const {data:updated}=await svc.from("video_generations")
   .update({provider_job_id:job.id||null,status,
     video_url:status==="done"?job.url:null,updated_at:new Date().toISOString()})
   .eq("id",gen.id).select("*").single();
  return NextResponse.json({generation:updated||gen,providerCredits,
   userCreditCost:userCreditCost()});
 }catch(e:any){
  const {data:failed}=await svc.rpc("fail_video_generation",
   {p_id:gen.id,p_error:e?.message||"Generation failed"});
  return NextResponse.json({message:`Generation failed — your VideoMelo credits were refunded. ${e?.message||""}`,
   generation:failed?.generation||gen,refunded:failed?.refunded??userCreditCost()},{status:502});
 }
}

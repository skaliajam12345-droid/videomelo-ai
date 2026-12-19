import {NextResponse} from "next/server";
import {generationStatus,requireUser,getServiceSupabase} from "@/lib/shotstack";

// Poll one of the caller's generations. On done: save the permanent video
// URL (preview/download in My Videos). On failed: refund once via RPC.
export async function GET(req:Request){
 const auth=await requireUser(req);
 if(!("user" in auth)||!auth.user)
  return NextResponse.json({message:auth.error},{status:auth.status});
 const id=new URL(req.url).searchParams.get("id")||"";
 if(!id)return NextResponse.json({message:"Missing generation id."},{status:400});
 const svc=getServiceSupabase();
 if(!svc)return NextResponse.json({message:"Server not configured."},{status:503});
 const {data:gen}=await svc.from("video_generations").select("*")
  .eq("id",id).eq("user_id",auth.user.id).maybeSingle();
 if(!gen)return NextResponse.json({message:"Generation not found."},{status:404});
 if(["done","failed","demo"].includes(gen.status)||!gen.provider_job_id)
  return NextResponse.json({generation:gen});
 try{
  const job=await generationStatus(gen.provider_job_id);
  if(job.status==="done"&&job.url){
   const {data:updated}=await svc.from("video_generations")
    .update({status:"done",video_url:job.url,error:null,
      updated_at:new Date().toISOString()})
    .eq("id",gen.id).select("*").single();
   return NextResponse.json({generation:updated||gen});
  }
  if(job.status==="failed"){
   const {data:failed}=await svc.rpc("fail_video_generation",
    {p_id:gen.id,p_error:job.error||"Shotstack generation failed"});
   return NextResponse.json({generation:failed?.generation||gen,
    refunded:failed?.refunded??0});
  }
  return NextResponse.json({generation:{...gen,status:"processing"},
   retryAfter:job.retryAfter});
 }catch(e:any){
  // Polling error is not a generation failure: keep credits, let UI retry.
  return NextResponse.json({generation:gen,
   message:e?.message||"Status check failed, retrying."});
 }
}

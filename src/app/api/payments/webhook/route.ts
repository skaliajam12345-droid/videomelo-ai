import {NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "crypto";
import {getServiceSupabase} from "@/lib/supabase/server";

// Payment webhook: the ONLY path that credits an account / activates membership.
// Requires PAYMENT_WEBHOOK_SECRET; verifies HMAC-SHA256 signature over the raw
// body (header: x-videomelo-signature, hex). Idempotent via
// process_verified_payment (unique provider+payment_id). Expected JSON:
// {provider,payment_id,user_id,kind:"credit_sale"|"membership",amount_cents,
//  currency,credits,plan_slug,status:"paid"|"failed"|"refunded"}
// Map your provider's real webhook payload to this shape in its adapter.
export async function POST(req:Request){
 const secret=process.env.PAYMENT_WEBHOOK_SECRET;
 if(!secret)return NextResponse.json({message:"Webhook not configured."},{status:503});
 const raw=await req.text();
 const sig=req.headers.get("x-videomelo-signature")||"";
 const expected=createHmac("sha256",secret).update(raw).digest("hex");
 const a=Buffer.from(sig),b=Buffer.from(expected);
 if(a.length!==b.length||!timingSafeEqual(a,b))
  return NextResponse.json({message:"Invalid signature."},{status:401});
 let body:any; try{body=JSON.parse(raw);}catch{
  return NextResponse.json({message:"Invalid JSON."},{status:400});}
 const svc=getServiceSupabase();
 if(!svc)return NextResponse.json({message:"Service role key not configured."},{status:503});
 const {data,error}=await svc.rpc("process_verified_payment",{
  p_provider:String(body.provider||process.env.PAYMENT_PROVIDER||"unknown"),
  p_payment_id:String(body.payment_id||""),p_user:body.user_id,
  p_kind:body.kind==="membership"?"membership":"credit_sale",
  p_amount_cents:Math.round(Number(body.amount_cents)||0),
  p_currency:String(body.currency||"USD"),
  p_credits:Math.round(Number(body.credits)||0),
  p_plan_slug:body.plan_slug||null,
  p_status:["paid","failed","refunded"].includes(body.status)?body.status:"failed"});
 if(error)return NextResponse.json({message:error.message},{status:500});
 return NextResponse.json({ok:true,result:data});
}

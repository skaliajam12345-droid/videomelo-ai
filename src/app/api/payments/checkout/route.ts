import {NextResponse} from "next/server";
import {getAnonSupabase,getServiceSupabase} from "@/lib/supabase/server";

// Secure checkout placeholder. Zero-budget mode: until the owner configures a
// supported payment provider (PAYMENT_PROVIDER + PAYMENT_SECRET_KEY in Vercel
// env, server-only) and an adapter is implemented/tested, checkout returns an
// honest 503 and NOTHING is charged. Frontend success is never trusted;
// credits/membership activate only via the verified webhook.
export async function POST(req:Request){
 const provider=process.env.PAYMENT_PROVIDER,secret=process.env.PAYMENT_SECRET_KEY;
 const auth=req.headers.get("authorization")||"";
 const anon=getAnonSupabase();
 if(!anon)return NextResponse.json({message:"Supabase not configured."},{status:503});
 const {data:{user}}=await anon.auth.getUser(auth.replace(/^Bearer\s+/i,""));
 if(!user)return NextResponse.json({message:"Please login first."},{status:401});
 const body=await req.json().catch(()=>({}));
 const kind=body.kind==="membership"?"membership":"credit_sale";
 const id=String(body.id||"");
 if(!id)return NextResponse.json({message:"Missing item."},{status:400});
 // Validate the item + price server-side from the database (never trust client price).
 const svc=getServiceSupabase()||anon;
 let amount_cents=0,currency="USD",credits=0,plan_slug:string|null=null;
 if(kind==="membership"){
  const {data}=await svc.from("membership_plans").select("*").eq("slug",id).eq("enabled",true).maybeSingle();
  if(!data||data.price_cents<=0)return NextResponse.json({message:"Plan not available."},{status:404});
  amount_cents=data.price_cents;currency=data.currency;plan_slug=data.slug;
 }else{
  const {data}=await svc.from("credit_packages").select("*").eq("id",id).eq("enabled",true).maybeSingle();
  if(!data)return NextResponse.json({message:"Package not available."},{status:404});
  amount_cents=data.price_cents;currency=data.currency;credits=data.credits+data.bonus_credits;
 }
 if(!provider||!secret){
  return NextResponse.json({
   message:"Payments are not configured yet (zero-budget mode). No charge was made. Owner: set PAYMENT_PROVIDER + PAYMENT_SECRET_KEY and connect a supported provider.",
   kind,amount_cents,currency,credits,plan_slug},{status:503});
 }
 // Provider configured but adapter intentionally not faked:
 return NextResponse.json({
  message:`Payment provider "${provider}" is configured but its checkout adapter is not implemented/tested yet. No charge was made.`,
  kind,amount_cents,currency,credits,plan_slug},{status:501});
}

import {NextResponse} from "next/server";
import {validateInput,quote,shotstackConfigured,maxProviderCredits,
 userCreditCost,requireUser} from "@/lib/shotstack";

// Free Shotstack quote: nothing is generated, reserved or charged. The UI
// shows this cost and must get explicit user confirmation before /generate.
export async function POST(req:Request){
 const auth=await requireUser(req);
 if(!("user" in auth)||!auth.user)
  return NextResponse.json({message:auth.error},{status:auth.status});
 const {input,error}=validateInput(await req.json().catch(()=>({})));
 if(error||!input)return NextResponse.json({message:error},{status:400});
 if(!shotstackConfigured())
  return NextResponse.json({configured:false,demo:true,providerCredits:null,
   userCreditCost:0,
   message:"Shotstack sandbox key not configured yet — Demo Mode, 0 credits."});
 try{
  const q=await quote(input);
  return NextResponse.json({configured:true,demo:false,
   providerCredits:q.credits,ceiling:q.ceiling,
   maxProviderCredits:maxProviderCredits(),
   withinCap:q.credits<=maxProviderCredits(),
   userCreditCost:userCreditCost()});
 }catch(e:any){
  return NextResponse.json({message:e?.message||"Quote failed."},{status:502});
 }
}

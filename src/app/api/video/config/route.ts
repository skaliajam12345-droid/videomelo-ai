import {NextResponse} from "next/server";
import {providerStatus,requireUser,isAdminEmail} from "@/lib/shotstack";

// Public shape for Studio (configured flag only, never the key). With an
// admin bearer token it also returns the full status for the Admin panel.
export async function GET(req:Request){
 const s=providerStatus();
 const auth=await requireUser(req);
 if("user" in auth&&auth.user&&isAdminEmail(auth.user.email))
  return NextResponse.json({...s,admin:true});
 return NextResponse.json({configured:s.configured&&s.serviceRoleConfigured,
  environment:s.environment,userCreditCost:s.userCreditCost,
  maxProviderCreditsPerGeneration:s.maxProviderCreditsPerGeneration});
}

import {MembershipPlans,CreditStore} from "@/components/monetization"; import AdSlot from "@/components/AdSlot";
export default function Pricing(){return <main className="wrap"><h1 className="h1 text-center">Pricing</h1>
<MembershipPlans/>
<h2 className="h2 text-center">Buy Credits</h2><CreditStore/>
<div className="mt-8"><AdSlot placement="pricing" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_PRICING}/></div></main>}

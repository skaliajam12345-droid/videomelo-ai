import {CreditStore,SponsoredSlot} from "@/components/monetization"; import AdSlot from "@/components/AdSlot";
export default function Page(){return <main className="wrap"><h1 className="h1 text-center">Credit Store</h1>
<p className="muted text-center mt-3">Buy credits for video generation. Added only after verified payment.</p>
<div className="mt-10"><CreditStore/></div><SponsoredSlot/>
<div className="mt-8"><AdSlot placement="store" slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT}/></div></main>}

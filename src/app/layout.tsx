import "./globals.css"; import Nav from "@/components/Nav"; import type {Metadata} from "next";
export const viewport={width:"device-width",initialScale:1};
export const metadata:Metadata={title:"VideoMelo AI — Create Amazing Videos With AI",description:"Create beautiful videos from text and images using powerful AI technology."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Nav/>{children}
<footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">VideoMelo AI · Demo Mode until a real video provider is connected · MIT open source<br/><span className="flex gap-4 justify-center mt-3"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms</a><a href="/contact">Contact</a></span></footer></body></html>}

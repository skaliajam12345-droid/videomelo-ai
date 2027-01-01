"use client";
import {useEffect} from "react";

/* The AI assistant is the external Chatzy widget (open shadow DOM,
   #chatzy-shadow-host). Its defaults are an 80px launcher and a
   530x704 panel that goes fullscreen on mobile. This component only
   restyles that widget: small floating button, compact panel, and a
   bottom offset that keeps it above the cookie banner while the
   banner is on screen. The widget script/account are untouched. */
const COMPACT_CSS = `
:host{--cz-launcher:48px;--cz-launcher-open:44px;--cz-gap:14px;--cz-right:14px}
.cz-panel{width:min(340px,calc(100vw - 28px));height:min(500px,calc(100dvh - var(--cz-bottom) - 72px));border-radius:16px;bottom:calc(var(--cz-launcher-open) + 10px)}
.cz-greeting{max-width:min(240px,calc(100vw - 28px));bottom:calc(var(--cz-launcher) + 10px)}
.cz-greeting-msg{padding:9px 11px;font-size:13px;line-height:1.45;border-radius:14px 14px 4px 14px}
.cz-launcher-face svg{width:22px;height:22px}
.cz-launcher-close svg{width:16px;height:16px}
.cz-mobile .cz-panel{position:fixed;inset:auto;right:12px;bottom:calc(var(--cz-bottom) + 56px);width:min(340px,calc(100vw - 24px));height:min(480px,calc(100dvh - var(--cz-bottom) - 76px));max-width:none;border-radius:16px;box-shadow:0 24px 64px -12px rgba(15,23,42,.28),0 0 0 1px rgba(15,23,42,.06)}
.cz-mobile.cz-open .cz-launcher{opacity:1;pointer-events:auto}
@media(max-width:480px){
 .cz-root:not(.cz-mobile) .cz-panel{position:fixed;inset:auto;right:12px;bottom:calc(var(--cz-bottom) + 56px);width:min(340px,calc(100vw - 24px));height:min(480px,calc(100dvh - var(--cz-bottom) - 76px));max-width:none;border-radius:16px}
 .cz-root:not(.cz-mobile).cz-open .cz-launcher{opacity:1;pointer-events:auto}
}`;

export default function ChatWidgetSizer(){
 useEffect(()=>{
  const apply=()=>{
   const host=document.getElementById("chatzy-shadow-host");
   if(!host?.shadowRoot)return;
   if(!host.shadowRoot.getElementById("vm-chat-compact")){
    const style=document.createElement("style");
    style.id="vm-chat-compact";
    style.textContent=COMPACT_CSS;
    host.shadowRoot.appendChild(style);
   }
   const cookieShown=!!document.querySelector('[aria-label="Cookie consent"]');
   const mobile=window.matchMedia("(max-width:640px)").matches;
   host.style.setProperty("--cz-bottom",
    cookieShown?(mobile?"278px":"188px"):(mobile?"14px":"16px"));
   host.style.setProperty("--cz-right",mobile?"12px":"16px");
  };
  apply();
  const observer=new MutationObserver(apply);
  observer.observe(document.body,{childList:true,subtree:true});
  window.addEventListener("resize",apply);
  return ()=>{observer.disconnect();window.removeEventListener("resize",apply);};
 },[]);
 return null;
}

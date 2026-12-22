"use client";
import {useEffect,useRef,useState} from "react";

// Real in-browser video editor. The file never leaves the user's device:
// trim, speed, mute, burned-in text/captions and export all run locally
// with Canvas + MediaRecorder, so it is free and has no watermark.
// AI captions use the browser's own speech-recognition AI when available;
// where the browser has none, the page says so plainly instead of faking it.

type Pos="top"|"center"|"bottom";

function fmt(s:number){if(!isFinite(s)||s<0)s=0;const m=Math.floor(s/60),r=Math.floor(s%60);
 return m+":"+String(r).padStart(2,"0");}

export default function Editor(){
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const recRef=useRef<any>(null);
 const cancelRef=useRef(false);
 const [url,setUrl]=useState<string|null>(null);
 const [name,setName]=useState("");
 const [duration,setDuration]=useState(0);
 const [start,setStart]=useState(0);
 const [end,setEnd]=useState(0);
 const [speed,setSpeed]=useState(1);
 const [muted,setMuted]=useState(false);
 const [text,setText]=useState("");
 const [caption,setCaption]=useState("");
 const [pos,setPos]=useState<Pos>("bottom");
 const [color,setColor]=useState("#ffffff");
 const [size,setSize]=useState(6);
 const [lang,setLang]=useState("en-US");
 const [listening,setListening]=useState(false);
 const [exporting,setExporting]=useState(false);
 const [progress,setProgress]=useState(0);
 const [outUrl,setOutUrl]=useState<string|null>(null);
 const [outName,setOutName]=useState("videomelo-edit.webm");
 const [msg,setMsg]=useState("");

 useEffect(()=>()=>{try{recRef.current?.stop();}catch{}},[]);

 function onFile(f:File|undefined){
  if(!f)return;
  if(url)URL.revokeObjectURL(url);
  setUrl(URL.createObjectURL(f));setName(f.name);
  setStart(0);setEnd(0);setDuration(0);setOutUrl(null);setProgress(0);
  setMsg("Video loaded. Set trim, text and speed, then export — free, no watermark.");
 }
 function onMeta(){
  const v=videoRef.current;if(!v)return;
  const d=isFinite(v.duration)?v.duration:0;
  setDuration(d);setEnd(d);v.playbackRate=speed;
 }
 function seek(t:number){const v=videoRef.current;if(v)v.currentTime=Math.min(Math.max(t,0),duration||t);}
 function playTrim(){
  const v=videoRef.current;if(!v)return;
  v.playbackRate=speed;v.muted=muted;v.currentTime=start;v.play().catch(()=>{});
 }
 function onTime(){
  const v=videoRef.current;if(!v||exporting)return;
  if(end>start&&v.currentTime>=end){v.pause();v.currentTime=start;}
 }

 function aiCaptions(){
  const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!SR){setMsg("AI captions are not supported in this browser. Try Chrome, or type the caption yourself below.");return;}
  if(listening){try{recRef.current?.stop();}catch{}setListening(false);return;}
  const rec=new SR();recRef.current=rec;
  rec.lang=lang;rec.continuous=true;rec.interimResults=true;
  let finalText=caption?caption+" ":"";
  rec.onresult=(e:any)=>{
   let interim="";
   for(let i=e.resultIndex;i<e.results.length;i++){
    const t=e.results[i][0].transcript;
    if(e.results[i].isFinal)finalText+=t+" ";else interim+=t;
   }
   setCaption((finalText+interim).trim());
  };
  rec.onerror=(e:any)=>{setListening(false);
   setMsg("AI captions stopped ("+(e.error||"error")+"). Allow microphone permission and try again.");};
  rec.onend=()=>setListening(false);
  try{rec.start();setListening(true);
   setMsg("AI is listening… play the video out loud near the microphone, or speak. Tap Stop when done.");
   playTrim();
  }catch{setMsg("Could not start AI captions in this browser.");}
 }

 function drawText(ctx:CanvasRenderingContext2D,w:number,h:number,t:string,y:number,px:number,fill:string){
  if(!t.trim())return;
  ctx.font="900 "+px+"px Inter, system-ui, sans-serif";
  ctx.textAlign="center";ctx.textBaseline="middle";
  const words=t.trim().split(/\s+/);const lines:string[]=[];let line="";
  for(const word of words){
   const test=line?line+" "+word:word;
   if(ctx.measureText(test).width>w*0.92&&line){lines.push(line);line=word;}else line=test;
  }
  if(line)lines.push(line);
  const lh=px*1.18;let cy=y-(lines.length-1)*lh/2;
  for(const l of lines){
   ctx.lineWidth=Math.max(3,px/9);ctx.strokeStyle="rgba(0,0,0,.85)";
   ctx.strokeText(l,w/2,cy);ctx.fillStyle=fill;ctx.fillText(l,w/2,cy);cy+=lh;
  }
 }

 async function exportVideo(){
  const v=videoRef.current;
  if(!v||!url||exporting)return;
  if(typeof MediaRecorder==="undefined"){
   setMsg("Export is not supported in this browser. Try Chrome or Edge.");return;}
  const from=Math.max(0,Math.min(start,duration));
  const to=end>from?Math.min(end,duration):duration;
  if(to-from<0.2){setMsg("Trim is too short — move the end point later.");return;}
  cancelRef.current=false;setExporting(true);setProgress(0);setOutUrl(null);
  setMsg("Exporting in your browser… keep this tab open.");
  const scale=Math.min(1,1080/Math.max(v.videoWidth||720,v.videoHeight||1280));
  const w=Math.max(2,Math.round((v.videoWidth||720)*scale/2)*2);
  const h=Math.max(2,Math.round((v.videoHeight||1280)*scale/2)*2);
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d");if(!ctx){setExporting(false);return;}
  const stream=(canvas as any).captureStream(30) as MediaStream;
  let hasAudio=false;
  if(!muted){
   try{
    const vs=(v as any).captureStream?.()||(v as any).mozCaptureStream?.();
    vs?.getAudioTracks?.().forEach((t:MediaStreamTrack)=>{stream.addTrack(t);hasAudio=true;});
   }catch{}
  }
  const mime=["video/mp4;codecs=avc1","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"]
   .find(m=>{try{return MediaRecorder.isTypeSupported(m);}catch{return false;}});
  const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:8000000}:undefined);
  const chunks:Blob[]=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  const stopped=new Promise<void>(res=>{rec.onstop=()=>res();});
  v.pause();v.muted=muted;v.playbackRate=speed;v.currentTime=from;
  await new Promise<void>(res=>{
   const done=()=>{v.removeEventListener("seeked",done);res();};
   v.addEventListener("seeked",done);setTimeout(done,800);
  });
  rec.start(250);
  const draw=()=>{
   ctx.drawImage(v,0,0,w,h);
   const px=Math.max(16,h*size/100);
   const y=pos==="top"?h*0.09:pos==="center"?h*0.5:h*0.86;
   drawText(ctx,w,h,text,y,px,color);
   if(caption.trim())drawText(ctx,w,h,caption,h*0.955,Math.max(14,h*0.036),"#ffffff");
   setProgress(Math.min(100,Math.round((v.currentTime-from)/(to-from)*100)));
  };
  draw();
  await v.play().catch(()=>{});
  await new Promise<void>(res=>{
   const tick=()=>{
    draw();
    if(cancelRef.current||v.currentTime>=to||v.ended){res();return;}
    requestAnimationFrame(tick);
   };
   requestAnimationFrame(tick);
  });
  v.pause();
  if(rec.state!=="inactive")rec.stop();
  await stopped;
  setExporting(false);
  if(cancelRef.current){setMsg("Export cancelled. Nothing was uploaded anywhere.");setProgress(0);return;}
  const type=mime?.startsWith("video/mp4")?"video/mp4":"video/webm";
  const blob=new Blob(chunks,{type});
  if(!blob.size){setMsg("Export failed in this browser. Try Chrome, or a shorter trim.");return;}
  const ext=type==="video/mp4"?"mp4":"webm";
  setOutName("videomelo-edit."+ext);
  setOutUrl(URL.createObjectURL(blob));setProgress(100);
  setMsg("Done — "+(blob.size/1048576).toFixed(1)+" MB, no watermark"+(muted||!hasAudio?", no audio track":"")+". Download below.");
 }

 const overlayY=pos==="top"?"8%":pos==="center"?"50%":"84%";
 return <main className="wrap max-w-3xl">
  <h1 className="h1">AI Video Editor</h1>
  <p className="muted mt-3">Trim, add text, AI captions and export — real editing in your
   browser, free, no watermark. Your video never leaves your device.</p>

  <div className="card grid gap-4 mt-6">
   <label>Choose a video<input type="file" accept="video/*" className="input"
    onChange={e=>onFile(e.target.files?.[0])}/></label>
   {name&&<p className="muted text-sm break-all">{name}{duration?" · "+fmt(duration):""}</p>}
   {url&&<div className="relative">
    <video ref={videoRef} src={url} controls playsInline className="w-full max-h-[70vh] rounded-xl bg-black"
     onLoadedMetadata={onMeta} onTimeUpdate={onTime}/>
    {(text||caption)&&<div className="absolute left-0 right-0 px-3 text-center pointer-events-none"
     style={{top:overlayY,transform:"translateY(-50%)"}}>
     {text&&<div className="font-black" style={{color,fontSize:"clamp(18px,5vw,34px)",
      textShadow:"0 2px 8px #000,0 0 3px #000"}}>{text}</div>}
    </div>}
    {caption&&<div className="absolute left-0 right-0 bottom-10 px-3 text-center pointer-events-none">
     <span className="font-bold text-white" style={{fontSize:"clamp(13px,3.5vw,20px)",
      textShadow:"0 2px 8px #000,0 0 3px #000"}}>{caption}</span></div>}
   </div>}
  </div>

  {url&&<>
  <div className="card grid gap-4 mt-4">
   <b>✂️ Trim</b>
   <label className="text-sm">Start: {fmt(start)}
    <input type="range" min={0} max={duration||0} step={0.1} value={start} className="w-full"
     onChange={e=>{const t=+e.target.value;setStart(Math.min(t,end));seek(t);}}/></label>
   <label className="text-sm">End: {fmt(end)}
    <input type="range" min={0} max={duration||0} step={0.1} value={end} className="w-full"
     onChange={e=>{const t=+e.target.value;setEnd(Math.max(t,start));seek(t);}}/></label>
   <p className="muted text-sm">Clip length: {fmt(Math.max(0,end-start))} (at {speed}× ≈ {fmt(Math.max(0,end-start)/speed)})</p>
   <div className="flex flex-wrap gap-2">
    <button className="btn-ghost min-h-11" onClick={playTrim}>▶ Play trimmed part</button>
    <button className="btn-ghost min-h-11" onClick={()=>{setStart(0);setEnd(duration);}}>Reset trim</button>
   </div>
   <div className="grid sm:grid-cols-2 gap-3">
    <label className="text-sm">Speed<select className="input" value={speed}
     onChange={e=>{const s=+e.target.value;setSpeed(s);if(videoRef.current)videoRef.current.playbackRate=s;}}>
     {[0.5,0.75,1,1.25,1.5,2].map(s=><option key={s} value={s}>{s}×</option>)}</select></label>
    <label className="text-sm flex items-center gap-2 pt-6">
     <input type="checkbox" checked={muted} className="w-5 h-5"
      onChange={e=>{setMuted(e.target.checked);if(videoRef.current)videoRef.current.muted=e.target.checked;}}/>
     Mute audio in export</label>
   </div>
  </div>

  <div className="card grid gap-4 mt-4">
   <b>🔤 Text on video</b>
   <label className="text-sm">Title / big text<input className="input" value={text}
    onChange={e=>setText(e.target.value)} placeholder="e.g. Funny Animals! 😂"/></label>
   <div className="grid grid-cols-3 gap-3">
    <label className="text-sm">Position<select className="input" value={pos}
     onChange={e=>setPos(e.target.value as Pos)}>
     <option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option>
     </select></label>
    <label className="text-sm">Colour<input type="color" className="input !p-1 h-11" value={color}
     onChange={e=>setColor(e.target.value)}/></label>
    <label className="text-sm">Size<select className="input" value={size}
     onChange={e=>setSize(+e.target.value)}>
     <option value={4}>Small</option><option value={6}>Medium</option>
     <option value={8}>Big</option><option value={11}>Huge</option></select></label>
   </div>
  </div>

  <div className="card grid gap-4 mt-4">
   <b>🤖 AI Auto Captions</b>
   <p className="muted text-sm">Uses your browser&apos;s speech-recognition AI, free.
    It listens through the microphone, so play the video out loud near it, or speak the lines.</p>
   <div className="flex flex-wrap gap-2 items-end">
    <label className="text-sm grow">Language<select className="input" value={lang}
     onChange={e=>setLang(e.target.value)}>
     <option value="en-US">English</option><option value="bn-BD">বাংলা (Bengali)</option>
     <option value="hi-IN">हिन्दी (Hindi)</option></select></label>
    <button className="btn min-h-12" onClick={aiCaptions}>
     {listening?"⏹ Stop AI captions":"🎙 Start AI captions"}</button>
   </div>
   <label className="text-sm">Caption text (edit freely)<textarea className="input" rows={2}
    value={caption} onChange={e=>setCaption(e.target.value)}
    placeholder="AI caption will appear here…"/></label>
  </div>

  <div className="card grid gap-4 mt-4">
   <b>⬇️ Export</b>
   <p className="muted text-sm">Export plays the trimmed part once and records it, so a
    30-second clip takes about 30 seconds. No watermark, no credits.</p>
   {exporting?<>
    <div className="h-3 rounded-full bg-white/10 overflow-hidden">
     <div className="h-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all"
      style={{width:progress+"%"}}/></div>
    <p className="muted text-sm">Exporting… {progress}%</p>
    <button className="btn-ghost min-h-12 w-fit" onClick={()=>{cancelRef.current=true;}}>Cancel export</button>
   </>:<button className="btn min-h-12 w-fit" onClick={exportVideo}>Export edited video</button>}
   {outUrl&&<><video src={outUrl} controls playsInline className="w-full max-h-96 rounded-xl bg-black"/>
    <a className="btn min-h-12 w-fit" href={outUrl} download={outName}>Download {outName}</a></>}
  </div>
  </>}
  {msg&&<p className="card mt-4 text-amber-200" role="status">{msg}</p>}
 </main>;
}

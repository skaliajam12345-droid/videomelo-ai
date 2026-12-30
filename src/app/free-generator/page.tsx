"use client";
import { useRef, useState } from "react";

// Free AI Slideshow Video generator — zero budget, no API key, no credits.
// Scene images come from Pollinations' free public image endpoint, then the
// video is rendered entirely in the user's browser (Canvas + MediaRecorder)
// with Ken Burns zoom/pan and burned-in captions. Honest label: this is an
// animated slideshow, not full AI motion video (that is Studio).

type Scene = { prompt: string; caption: string; img: HTMLImageElement | null; url: string };

const STYLES = ["cinematic", "cartoon", "anime", "photorealistic", "3d render", "watercolor"];

export default function FreeGenerator() {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [format, setFormat] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [busy, setBusy] = useState("");
  const [progress, setProgress] = useState(0);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const cancelRef = useRef(false);

  const dims = format === "9:16" ? [720, 1280] : format === "16:9" ? [1280, 720] : [960, 960];

  function makeScenes() {
    const t = topic.trim();
    if (!t) { setMsg("Type a topic first, e.g. 'a brave cat exploring a jungle'."); return; }
    const beats = [
      `opening scene, ${t}, wide establishing shot`,
      `${t}, close up, main character, expressive`,
      `${t}, action moment, dynamic movement`,
      `${t}, beautiful detail shot, dramatic light`,
      `${t}, happy ending scene, warm light`,
    ];
    const caps = ["", "", "", "", "The End"];
    setScenes(beats.map((p, i) => ({ prompt: p, caption: caps[i], img: null, url: "" })));
    setOutUrl(null);
    setMsg("5 scenes ready. Edit prompts/captions if you want, then press Generate Free Video.");
  }

  function loadImage(prompt: string, seed: number): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const [w, h] = dims;
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + ", " + style + " style, high quality")}?width=${w}&height=${h}&seed=${seed}&nologo=true`;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("image failed"));
      img.src = url;
    });
  }

  async function generate() {
    if (!scenes.length) { makeScenes(); return; }
    cancelRef.current = false;
    setOutUrl(null); setProgress(0);
    const loaded: Scene[] = [];
    for (let i = 0; i < scenes.length; i++) {
      if (cancelRef.current) { setBusy(""); setMsg("Cancelled."); return; }
      setBusy(`Making AI image ${i + 1} of ${scenes.length}… (free service, can take 10–30s each)`);
      let img: HTMLImageElement | null = null;
      for (let attempt = 0; attempt < 2 && !img; attempt++) {
        try { img = await loadImage(scenes[i].prompt, 1000 + i * 77 + attempt * 13); }
        catch { /* retry once with another seed */ }
      }
      if (!img) { setBusy(""); setMsg(`Scene ${i + 1} image failed — free service busy. Wait a minute and try again.`); return; }
      loaded.push({ ...scenes[i], img, url: img.src });
      setScenes([...loaded, ...scenes.slice(i + 1)]);
      setProgress(Math.round(((i + 1) / scenes.length) * 50));
    }
    // Render slideshow video in-browser
    setBusy("Rendering video in your browser…");
    const [W, H] = dims;
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d")!;
    const stream = (canvas as any).captureStream(30);
    const mime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(m => (window as any).MediaRecorder?.isTypeSupported?.(m)) || "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6_000_000 } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise<Blob>(res => { rec.onstop = () => res(new Blob(chunks, { type: "video/webm" })); });
    rec.start(200);
    const perScene = 3000, fade = 400;
    const total = loaded.length * perScene;
    const t0 = performance.now();
    await new Promise<void>(resolve => {
      const draw = () => {
        if (cancelRef.current) { resolve(); return; }
        const t = performance.now() - t0;
        if (t >= total) { resolve(); return; }
        const idx = Math.min(loaded.length - 1, Math.floor(t / perScene));
        const local = (t - idx * perScene) / perScene;
        const drawScene = (s: Scene, alpha: number, prog: number) => {
          if (!s.img) return;
          ctx.globalAlpha = alpha;
          const scale = Math.max(W / s.img.width, H / s.img.height) * (1.05 + prog * 0.12);
          const dw = s.img.width * scale, dh = s.img.height * scale;
          const dx = (W - dw) / 2 + (idx % 2 ? -1 : 1) * prog * W * 0.02;
          const dy = (H - dh) / 2;
          ctx.drawImage(s.img, dx, dy, dw, dh);
          ctx.globalAlpha = 1;
        };
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        drawScene(loaded[idx], 1, local);
        const intoNext = t - idx * perScene - (perScene - fade);
        if (intoNext > 0 && idx + 1 < loaded.length) drawScene(loaded[idx + 1], intoNext / fade, 0);
        const cap = loaded[idx].caption.trim();
        if (cap) {
          ctx.font = `bold ${Math.round(W * 0.055)}px sans-serif`;
          ctx.textAlign = "center";
          ctx.lineWidth = 8; ctx.strokeStyle = "rgba(0,0,0,0.85)";
          ctx.strokeText(cap, W / 2, H - H * 0.07);
          ctx.fillStyle = "#fff"; ctx.fillText(cap, W / 2, H - H * 0.07);
        }
        setProgress(50 + Math.round((t / total) * 50));
        requestAnimationFrame(draw);
      };
      draw();
    });
    rec.stop();
    const blob = await done;
    setBusy(""); setProgress(100);
    if (cancelRef.current) { setMsg("Cancelled."); return; }
    setOutUrl(URL.createObjectURL(blob));
    setMsg("Done! Free animated slideshow video ready — download below, no watermark. For full AI motion video, use Studio.");
  }

  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px" }}>
      <h1>🎞️ Free AI Slideshow Video</h1>
      <p className="muted">Type a topic — AI makes 5 scene images free, then your browser turns them into a moving video with zoom, pan and captions. No credits, no watermark, no signup needed — the slideshow is always free and never touches your Studio credit balance (50 free signup credits + 10 daily). This is an animated slideshow; for full AI motion video use <a href="/studio">Studio</a>.</p>
      <div className="card" style={{ display: "grid", gap: 12 }}>
        <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic, e.g. a brave cat exploring a jungle" style={{ padding: 12, borderRadius: 10, width: "100%" }} />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <select value={style} onChange={e => setStyle(e.target.value)} style={{ padding: 10, borderRadius: 10 }}>
            {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={format} onChange={e => setFormat(e.target.value as any)} style={{ padding: 10, borderRadius: 10 }}>
            <option value="9:16">9:16 Shorts/Reels</option>
            <option value="16:9">16:9 YouTube</option>
            <option value="1:1">1:1 Square</option>
          </select>
          <button className="btn-ghost" onClick={makeScenes}>Make 5 scenes</button>
          <button className="btn" onClick={generate} disabled={!!busy}>{busy ? "Working…" : "Generate Free Video"}</button>
          {busy && <button className="btn-ghost" onClick={() => { cancelRef.current = true; }}>Cancel</button>}
        </div>
        {busy && <p>{busy} {progress}%</p>}
        {msg && <p className="muted">{msg}</p>}
      </div>
      {scenes.length > 0 && (
        <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
          {scenes.map((s, i) => (
            <div key={i} className="card" style={{ display: "flex", gap: 12, alignItems: "center" }}>
              {s.url ? <img src={s.url} alt="" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 10 }} /> : <div style={{ width: 72, height: 72, borderRadius: 10, background: "#222" }} />}
              <div style={{ flex: 1, display: "grid", gap: 6 }}>
                <input value={s.prompt} onChange={e => setScenes(scenes.map((x, j) => j === i ? { ...x, prompt: e.target.value } : x))} style={{ padding: 8, borderRadius: 8, width: "100%" }} />
                <input value={s.caption} placeholder="Caption text on video (optional)" onChange={e => setScenes(scenes.map((x, j) => j === i ? { ...x, caption: e.target.value } : x))} style={{ padding: 8, borderRadius: 8, width: "100%" }} />
              </div>
            </div>
          ))}
        </div>
      )}
      {outUrl && (
        <div className="card" style={{ marginTop: 16, display: "grid", gap: 12, justifyItems: "center" }}>
          <video src={outUrl} controls style={{ maxWidth: "100%", maxHeight: 520, borderRadius: 12 }} />
          <a className="btn" href={outUrl} download="videomelo-free-video.webm">⬇ Download video (WebM)</a>
          <p className="muted">WebM plays on YouTube upload fine. Want trim/text/music? Open it in the free <a href="/editor">AI Editor</a>.</p>
        </div>
      )}
      <div className="card" style={{ marginTop: 16 }}>
        <b>More free AI tools</b>
        <p className="muted">Full AI motion generators (Seedance, Kling, Hailuo) have no free public API — anyone promising unlimited free is hiding a paid key. Their own apps give small daily free credits; use them there, then finish here in the Editor. Voiceover partner tool: <a href="/affiliate">see Affiliate tools</a>.</p>
      </div>
    </main>
  );
}

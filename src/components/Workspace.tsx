"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";

/* AI Movie Maker Workspace.
   Real wiring: generation uses the existing /api/video/quote -> confirm ->
   /api/video/generate -> /api/video/status flow (Shotstack PixVerse V6,
   quote first, refund on failure). Video history/media read the real
   Supabase video_generations table for the signed-in user.
   Projects/scenes/characters have no backend table yet, so they autosave
   in this browser (localStorage) and the UI says so plainly. */

type Scene = {
  id: string; chapter: number; title: string; prompt: string; negative: string;
  camera: string; background: string; dialogue: string; music: string;
  duration: number; ratio: string; status: "draft" | "generating" | "done" | "failed";
  videoUrl?: string; imageUrl: string; characterIds: string[];
};
type Character = { id: string; name: string; desc: string; image: string };
type Project = {
  id: string; title: string; story: string; created: number; updated: number;
  scenes: Scene[]; characters: Character[];
};
type View = "dashboard" | "canvas" | "story" | "characters" | "media" | "history";

const KEY = "vm-movie-projects-v1";
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const blankScene = (chapter = 1, n = 1): Scene => ({
  id: uid(), chapter, title: `Scene ${n}`, prompt: "", negative: "blurry, distorted, watermark, text",
  camera: "Slow push-in", background: "", dialogue: "", music: "",
  duration: 5, ratio: "9:16", status: "draft", imageUrl: "", characterIds: [],
});
const blankProject = (title = "Untitled Movie"): Project => ({
  id: uid(), title, story: "", created: Date.now(), updated: Date.now(),
  scenes: [blankScene(1, 1)], characters: [],
});

const NAV: [View, string, string][] = [
  ["dashboard", "Dashboard", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
  ["canvas", "Movie Canvas", "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4"],
  ["story", "Story Generator", "M5 4h14v16H5zM9 8h6M9 12h6M9 16h4"],
  ["characters", "Character Library", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6"],
  ["media", "Media Assets", "M4 5h16v14H4zM9 9h.01M4 15l5-5 4 4 3-3 4 4"],
  ["history", "Video History", "M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2"],
];
function Ico({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 shrink-0" aria-hidden><path d={d} /></svg>;
}

export default function Workspace() {
  const [view, setView] = useState<View>("dashboard");
  const [projects, setProjects] = useState<Project[]>([]);
  const [pid, setPid] = useState<string>("");
  const [sel, setSel] = useState<string>("");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [msg, setMsg] = useState("");
  const [savedAt, setSavedAt] = useState("");
  const [email, setEmail] = useState("");
  const [balance, setBalance] = useState<number | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [histMsg, setHistMsg] = useState("Loading…");
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [quote, setQuote] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [storyText, setStoryText] = useState("");
  const [perChapter, setPerChapter] = useState(30);
  const dragId = useRef("");
  const panStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const idem = useRef("");

  const project = projects.find((p) => p.id === pid) || projects[0];
  const scene = project?.scenes.find((s) => s.id === sel) || project?.scenes[0];

  /* load + autosave (local browser storage — no backend table yet) */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const list: Project[] = raw ? JSON.parse(raw) : [];
      const init = list.length ? list : [blankProject("My First Movie")];
      setProjects(init); setPid(init[0].id); setSel(init[0].scenes[0]?.id || "");
      setStoryText(init[0].story || "");
    } catch { const p = blankProject("My First Movie"); setProjects([p]); setPid(p.id); }
  }, []);
  useEffect(() => {
    if (!projects.length) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(projects)); setSavedAt(new Date().toLocaleTimeString()); }
      catch { setMsg("Browser storage is full — export the project JSON and remove large character images."); }
    }, 400);
    return () => clearTimeout(t);
  }, [projects]);

  const loadAccount = useCallback(async () => {
    fetch("/api/video/config").then((r) => r.json())
      .then((d) => setConfigured(Boolean(d.configured))).catch(() => setConfigured(false));
    const s = getSupabase();
    if (!s) { setHistMsg("Supabase is not configured in this environment."); return; }
    const { data: { user } } = await s.auth.getUser();
    if (!user) { setHistMsg("Login to see your generated videos and credits."); return; }
    setEmail(user.email || "");
    const [{ data: w }, { data: v }] = await Promise.all([
      s.from("credit_wallets").select("balance").eq("user_id", user.id).maybeSingle(),
      s.from("video_generations").select("*").eq("user_id", user.id)
        .order("created_at", { ascending: false }).limit(50),
    ]);
    setBalance(w?.balance ?? 0); setHistory(v || []); setHistMsg("");
  }, []);
  useEffect(() => { loadAccount(); }, [loadAccount]);

  function patch(fn: (p: Project) => Project) {
    if (!project) return;
    setProjects((ps) => ps.map((p) => p.id === project.id ? { ...fn(p), updated: Date.now() } : p));
  }
  function patchScene(fn: (s: Scene) => Scene) {
    if (!scene) return;
    patch((p) => ({ ...p, scenes: p.scenes.map((s) => s.id === scene.id ? fn(s) : s) }));
  }
  function newProject() {
    const p = blankProject();
    setProjects((ps) => [p, ...ps]); setPid(p.id); setSel(p.scenes[0].id);
    setStoryText(""); setView("canvas"); setMsg("New movie project created.");
  }
  function openProject(p: Project) {
    setPid(p.id); setSel(p.scenes[0]?.id || ""); setStoryText(p.story || ""); setView("canvas");
  }
  function deleteProject(p: Project) {
    if (!confirm(`Delete project "${p.title}" from this browser?`)) return;
    setProjects((ps) => {
      const rest = ps.filter((x) => x.id !== p.id);
      return rest.length ? rest : [blankProject("My First Movie")];
    });
    setMsg("Project deleted from this browser.");
  }
  function addScene(afterId?: string, branchOf?: Scene) {
    if (!project) return;
    if (project.scenes.length >= 450) { setMsg("Maximum 450 clips per movie reached."); return; }
    const base = branchOf || scene;
    const s: Scene = branchOf
      ? { ...branchOf, id: uid(), title: branchOf.title + " (alt)", status: "draft", videoUrl: undefined }
      : { ...blankScene(base?.chapter || 1, project.scenes.length + 1),
          ratio: base?.ratio || "9:16", characterIds: base?.characterIds || [] };
    patch((p) => {
      const i = afterId ? p.scenes.findIndex((x) => x.id === afterId) : p.scenes.length - 1;
      const scenes = [...p.scenes]; scenes.splice(i + 1, 0, s);
      return { ...p, scenes };
    });
    setSel(s.id); setMsg(branchOf ? "Alternative scene version added." : "Scene added.");
  }
  function deleteScene(id: string) {
    if (!project || project.scenes.length <= 1) { setMsg("A movie needs at least one scene."); return; }
    patch((p) => ({ ...p, scenes: p.scenes.filter((s) => s.id !== id) }));
    if (sel === id) setSel(project.scenes.find((s) => s.id !== id)?.id || "");
  }
  function moveScene(fromId: string, toId: string) {
    if (!project || fromId === toId) return;
    patch((p) => {
      const scenes = [...p.scenes];
      const from = scenes.findIndex((s) => s.id === fromId);
      const to = scenes.findIndex((s) => s.id === toId);
      if (from < 0 || to < 0) return p;
      const [moved] = scenes.splice(from, 1); scenes.splice(to, 0, moved);
      return { ...p, scenes };
    });
  }

  /* Story -> scenes: local breakdown (no AI claim). One paragraph/sentence
     per scene, grouped into chapters of N scenes, capped 15 chapters/450. */
  function buildFromStory() {
    const parts = storyText.split(/\n\s*\n|\n/).map((x) => x.trim()).filter(Boolean);
    const lines = parts.length > 1 ? parts
      : storyText.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
    if (!lines.length) { setMsg("Write or paste your story first."); return; }
    const capped = lines.slice(0, 450);
    const scenes: Scene[] = capped.map((line, i) => ({
      ...blankScene(Math.min(15, Math.floor(i / Math.max(1, perChapter)) + 1), i + 1),
      title: `Scene ${i + 1}`,
      prompt: line.slice(0, 500),
      ratio: scene?.ratio || "9:16",
    }));
    patch((p) => ({ ...p, story: storyText, scenes }));
    setSel(scenes[0].id); setView("canvas");
    setMsg(`${scenes.length} scenes created across ${Math.min(15, Math.ceil(scenes.length / Math.max(1, perChapter)))} chapter(s). Edit each scene prompt, then generate.`);
  }

  function exportProject(kind: "json" | "script") {
    if (!project) return;
    const body = kind === "json" ? JSON.stringify(project, null, 2)
      : [`${project.title}`, "", project.story, "",
         ...project.scenes.map((s, i) =>
           `Chapter ${s.chapter} · Clip ${i + 1} · ${s.title} (${s.duration}s, ${s.ratio})\nPrompt: ${s.prompt}\nCamera: ${s.camera}\nBackground: ${s.background}\nDialogue: ${s.dialogue}\nMusic: ${s.music}\n`),
        ].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    a.download = project.title.replace(/[^\w-]+/g, "-").toLowerCase() + (kind === "json" ? ".json" : "-script.txt");
    a.click(); URL.revokeObjectURL(a.href);
  }

  function onCharacterImage(file: File | undefined, charId?: string) {
    if (!file || !project) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const scale = Math.min(1, 512 / Math.max(img.width, img.height));
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", 0.82);
      if (charId) patch((p) => ({ ...p, characters: p.characters.map((x) => x.id === charId ? { ...x, image: data } : x) }));
      else patch((p) => ({ ...p, characters: [...p.characters,
        { id: uid(), name: `Character ${p.characters.length + 1}`, desc: "", image: data }] }));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  }

  /* ---- real generation (existing API, quote -> confirm) ---- */
  async function token() {
    const s = getSupabase(); if (!s) return null;
    const { data: { session } } = await s.auth.getSession();
    return session?.access_token || null;
  }
  async function api(path: string, init?: RequestInit) {
    const t = await token();
    if (!t) throw new Error("Login first to generate.");
    const r = await fetch(path, { ...init, headers: { "Content-Type": "application/json", Authorization: "Bearer " + t } });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.message || "Request failed");
    return d;
  }
  function fullPrompt(s: Scene) {
    const chars = (project?.characters || []).filter((c) => s.characterIds.includes(c.id))
      .map((c) => `${c.name}: ${c.desc}`).join("; ");
    return [s.prompt, chars && `Characters (keep identical): ${chars}`,
      s.background && `Background: ${s.background}`,
      s.camera && `Camera: ${s.camera}`,
      s.dialogue && `Dialogue: "${s.dialogue}"`].filter(Boolean).join(". ").slice(0, 1500);
  }
  const payload = () => scene && ({
    mode: scene.imageUrl.trim() ? "image" : "text",
    prompt: fullPrompt(scene), negativePrompt: scene.negative,
    duration: scene.duration, ratio: scene.ratio, imageUrl: scene.imageUrl.trim(),
  });
  async function getQuote() {
    if (!scene || busy) return;
    if (!scene.prompt.trim()) { setMsg("Write the scene prompt first."); return; }
    setBusy(true); setQuote(null);
    try {
      const d = await api("/api/video/quote", { method: "POST", body: JSON.stringify(payload()) });
      setQuote(d); idem.current = crypto.randomUUID();
      setMsg(!d.configured ? d.message
        : `Estimated cost: ${d.providerCredits} Shotstack sandbox credits + ${d.userCreditCost} VideoMelo credits.${d.withinCap ? "" : " Exceeds the safety cap — shorten the clip."} Confirm to generate.`);
    } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }
  async function poll(id: string, sceneId: string) {
    for (let i = 0; i < 60; i++) {
      const d = await api("/api/video/status?id=" + encodeURIComponent(id));
      const g = d.generation; setProgress(Math.min(95, 30 + i * 2));
      if (g.status === "done") {
        setProgress(100);
        patch((p) => ({ ...p, scenes: p.scenes.map((s) => s.id === sceneId
          ? { ...s, status: "done", videoUrl: g.video_url } : s) }));
        setMsg("Scene video ready — preview on the canvas and in Video History.");
        loadAccount(); return;
      }
      if (g.status === "failed") {
        setProgress(0);
        patch((p) => ({ ...p, scenes: p.scenes.map((s) => s.id === sceneId ? { ...s, status: "failed" } : s) }));
        setMsg("Generation failed — your VideoMelo credits were refunded. " + (g.error || ""));
        return;
      }
      setMsg("Generating in Shotstack sandbox… status: " + g.status);
      await new Promise((r) => setTimeout(r, Math.max(3, (d.retryAfter || 5)) * 1000));
    }
    setMsg("Still generating — check Video History in a few minutes.");
  }
  async function generate() {
    if (!scene || busy || !quote?.withinCap) return;
    const sceneId = scene.id;
    setBusy(true); setProgress(20);
    patch((p) => ({ ...p, scenes: p.scenes.map((s) => s.id === sceneId ? { ...s, status: "generating" } : s) }));
    try {
      const d = await api("/api/video/generate", { method: "POST",
        body: JSON.stringify({ ...payload(), confirm: true, idempotencyKey: idem.current }) });
      setQuote(null); const g = d.generation;
      if (g.status === "done") {
        setProgress(100);
        patch((p) => ({ ...p, scenes: p.scenes.map((s) => s.id === sceneId
          ? { ...s, status: "done", videoUrl: g.video_url } : s) }));
        setMsg("Scene video ready."); loadAccount();
      } else await poll(g.id, sceneId);
    } catch (e: any) {
      setProgress(0);
      patch((p) => ({ ...p, scenes: p.scenes.map((s) => s.id === sceneId ? { ...s, status: "failed" } : s) }));
      setMsg(e.message);
    }
    setBusy(false);
  }

  const done = project?.scenes.filter((s) => s.status === "done").length || 0;
  const totalDur = project?.scenes.reduce((a, s) => a + s.duration, 0) || 0;
  const chapters = useMemo(() => {
    const m = new Map<number, Scene[]>();
    project?.scenes.forEach((s) => m.set(s.chapter, [...(m.get(s.chapter) || []), s]));
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [project]);
  const shownProjects = projects.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "all" || (filter === "done"
      ? p.scenes.every((s) => s.status === "done")
      : p.scenes.some((s) => s.status !== "done"))));

  if (!project) return <main className="wrap"><p className="muted">Loading workspace…</p></main>;

  const sidebar = (
    <aside className={`vm-ws-side ${collapsed ? "vm-ws-side-sm" : ""}`}>
      <button className="vm-ws-new" onClick={newProject}>＋ {!collapsed && "New Movie"}</button>
      <nav className="grid gap-1 mt-3" aria-label="Workspace">
        {NAV.map(([v, label, d]) => (
          <button key={v} onClick={() => { setView(v); setMobileNav(false); }}
            className={`vm-ws-nav ${view === v ? "vm-ws-nav-on" : ""}`} title={label}>
            <Ico d={d} />{!collapsed && <span>{label}</span>}
          </button>
        ))}
        <Link href="/editor" className="vm-ws-nav" title="AI Editor">
          <Ico d="M6 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM8.5 7.5L20 19M8.5 16.5L20 5" />
          {!collapsed && <span>AI Editor</span>}</Link>
        <Link href="/settings" className="vm-ws-nav" title="Settings">
          <Ico d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z" />
          {!collapsed && <span>Settings</span>}</Link>
      </nav>
      {!collapsed && <div className="vm-ws-side-foot">
        <p>{email ? <span className="break-all">{email}</span> : <Link className="underline" href="/login">Login</Link>}</p>
        <p>Credits: <b>{balance ?? "—"}</b> · <Link className="underline" href="/wallet">Wallet</Link></p>
        <p className="muted">Projects autosave in this browser{savedAt ? ` · ${savedAt}` : ""}.</p>
      </div>}
      <button className="vm-ws-nav mt-auto hidden lg:flex" onClick={() => setCollapsed(!collapsed)}>
        <span>{collapsed ? "»" : "« Collapse"}</span></button>
    </aside>
  );

  return (
    <main className="vm-ws">
      <div className="vm-ws-mobilebar">
        <button className="btn-ghost !px-3" aria-expanded={mobileNav} aria-label="Workspace menu"
          onClick={() => setMobileNav(!mobileNav)}>{mobileNav ? "✕" : "☰"}</button>
        <b className="truncate">{project.title}</b>
        <button className="btn !px-3" onClick={newProject}>＋ New</button>
      </div>
      <div className="vm-ws-body">
        <div className={mobileNav ? "vm-ws-sidewrap open" : "vm-ws-sidewrap"}>{sidebar}</div>

        <section className="vm-ws-main">
          {msg && <p className="vm-ws-msg" role="status">{msg}
            <button aria-label="Dismiss" onClick={() => setMsg("")}>✕</button></p>}

          {view === "dashboard" && <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div><h1 className="text-3xl font-black">Movie Dashboard</h1>
                <p className="muted mt-1">Plan a full movie — up to 15 chapters and 450 clips. Generation is real, quote first.</p></div>
              <button className="btn min-h-12" onClick={newProject}>＋ Create New Movie</button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 mt-5">
              <div className="card"><div className="muted text-sm">Credits</div>
                <div className="text-4xl font-black">{balance ?? "—"}</div>
                <p className="muted text-sm mt-1">{email ? "50 signup · +10 daily" : "Login to see balance"}</p></div>
              <div className="card"><div className="muted text-sm">Projects (this browser)</div>
                <div className="text-4xl font-black">{projects.length}</div>
                <p className="muted text-sm mt-1">Export JSON to back up</p></div>
              <div className="card"><div className="muted text-sm">Generated videos</div>
                <div className="text-4xl font-black">{history.length}</div>
                <p className="muted text-sm mt-1">From your account history</p></div>
            </div>
            <div className="flex flex-wrap gap-2 mt-5">
              <input className="input !w-auto flex-1 min-w-48" value={search} placeholder="Search projects…"
                onChange={(e) => setSearch(e.target.value)} aria-label="Search projects" />
              <select className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter projects">
                <option value="all">All projects</option><option value="progress">In progress</option>
                <option value="done">All scenes done</option></select>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
              {shownProjects.map((p) => {
                const d = p.scenes.filter((s) => s.status === "done").length;
                const thumb = p.scenes.find((s) => s.videoUrl)?.videoUrl;
                return <div key={p.id} className="card vm-ws-proj">
                  {thumb ? <video src={thumb} muted preload="metadata" className="vm-ws-thumb" />
                    : <div className="vm-ws-thumb vm-ws-thumb-empty">🎬 {p.scenes.length} scene{p.scenes.length === 1 ? "" : "s"}</div>}
                  <b className="block mt-3 truncate">{p.title}</b>
                  <p className="muted text-sm">{d}/{p.scenes.length} scenes done · edited {new Date(p.updated).toLocaleString()}</p>
                  <div className="vm-ws-bar"><div style={{ width: (p.scenes.length ? d / p.scenes.length * 100 : 0) + "%" }} /></div>
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <button className="btn min-h-11" onClick={() => openProject(p)}>Open</button>
                    <button className="btn-ghost min-h-11" onClick={() => deleteProject(p)}>Delete</button>
                  </div></div>;
              })}
              {shownProjects.length === 0 && <p className="muted">No projects match. Create a new movie to start.</p>}
            </div>
          </>}

          {view === "story" && <>
            <h1 className="text-3xl font-black">Story Generator</h1>
            <p className="muted mt-1">Paste a full story or script. Each paragraph becomes one scene
              (one sentence per scene if there are no paragraphs), grouped into chapters.
              This breakdown runs in your browser — then you edit and generate each scene for real.</p>
            <label className="block mt-4">Movie title
              <input className="input" value={project.title}
                onChange={(e) => patch((p) => ({ ...p, title: e.target.value }))} /></label>
            <label className="block mt-3">Story / script
              <textarea className="input" rows={12} value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder={"Chapter one begins…\n\nThe hero finds a strange signal…\n\n…"} /></label>
            <div className="flex flex-wrap gap-3 items-end mt-3">
              <label>Scenes per chapter
                <input type="number" min={1} max={450} className="input !w-32" value={perChapter}
                  onChange={(e) => setPerChapter(Math.max(1, Math.min(450, +e.target.value || 1)))} /></label>
              <button className="btn min-h-12" onClick={buildFromStory}>Build scenes from story</button>
              <button className="btn-ghost min-h-12" onClick={() => exportProject("script")}>Export script</button>
              <button className="btn-ghost min-h-12" onClick={() => exportProject("json")}>Export project JSON</button>
            </div>
            <p className="muted text-sm mt-3">Supports 15 chapters and up to 450 clips. Building scenes replaces the current scene list of “{project.title}”.</p>
          </>}

          {view === "characters" && <>
            <h1 className="text-3xl font-black">Character Library</h1>
            <p className="muted mt-1">Save a reference image and a fixed description per character.
              Selected characters are written into every scene prompt so they stay consistent.
              Images are stored in this browser; for image-to-video, paste a public image URL in the scene panel.</p>
            <label className="btn min-h-12 mt-4 cursor-pointer w-fit">＋ Add character image
              <input type="file" accept="image/*" className="hidden"
                onChange={(e) => onCharacterImage(e.target.files?.[0])} /></label>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 mt-4">
              {project.characters.map((c) => <div key={c.id} className="card grid gap-2">
                {c.image && <img src={c.image} alt={c.name} className="vm-ws-charimg" />}
                <label>Name<input className="input" value={c.name} onChange={(e) =>
                  patch((p) => ({ ...p, characters: p.characters.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x) }))} /></label>
                <label>Fixed description<textarea className="input" rows={3} value={c.desc}
                  placeholder="e.g. slim shadow hero, glowing red eyes, thin red scarf"
                  onChange={(e) => patch((p) => ({ ...p, characters: p.characters.map((x) => x.id === c.id ? { ...x, desc: e.target.value } : x) }))} /></label>
                <div className="flex gap-2 flex-wrap">
                  <label className="btn-ghost min-h-11 cursor-pointer">Replace image
                    <input type="file" accept="image/*" className="hidden"
                      onChange={(e) => onCharacterImage(e.target.files?.[0], c.id)} /></label>
                  <button className="btn-ghost min-h-11" onClick={() =>
                    patch((p) => ({ ...p, characters: p.characters.filter((x) => x.id !== c.id) }))}>Delete</button>
                </div></div>)}
              {project.characters.length === 0 && <p className="muted">No characters yet. Add a reference image to start.</p>}
            </div>
          </>}

          {(view === "media" || view === "history") && <>
            <h1 className="text-3xl font-black">{view === "media" ? "Media Assets" : "Video History"}</h1>
            {histMsg && <p className="card mt-4 text-amber-200">{histMsg}{" "}
              {!email && <Link className="underline" href="/login">Login</Link>}</p>}
            {view === "media" && project.characters.length > 0 && <>
              <h2 className="h2">Character reference images</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {project.characters.map((c) => <figure key={c.id} className="card !p-2">
                  <img src={c.image} alt={c.name} className="vm-ws-charimg" />
                  <figcaption className="text-sm mt-2 truncate">{c.name}</figcaption></figure>)}
              </div></>}
            <h2 className="h2">Generated videos</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {history.map((r) => <div key={r.id} className="card text-sm">
                <b className="line-clamp-2">{r.prompt}</b>
                <p className="muted mt-1">{r.status} · {r.aspect_ratio} · {r.duration_seconds}s · {r.credits_charged} credits · {new Date(r.created_at).toLocaleString()}</p>
                {r.video_url ? <><video src={r.video_url} controls preload="metadata" className="mt-3 w-full max-h-72 rounded-xl" />
                  <a className="btn mt-3 min-h-11" href={r.video_url} download>Download</a></>
                  : <p className="muted mt-2">No rendered video for this entry yet.</p>}
              </div>)}
              {history.length === 0 && !histMsg && <p className="muted">Nothing generated yet. Open the canvas and generate a scene.</p>}
            </div>
            <p className="muted text-sm mt-4">Audio, music and voice files: add music/voice in the{" "}
              <Link className="underline" href="/editor">free AI Editor</Link> after exporting clips.</p>
          </>}

          {view === "canvas" && <>
            <div className="flex flex-wrap items-center gap-2">
              <input className="vm-ws-title" value={project.title} aria-label="Movie title"
                onChange={(e) => patch((p) => ({ ...p, title: e.target.value }))} />
              <span className="muted text-sm">{done}/{project.scenes.length} done · {totalDur}s total</span>
              <span className="flex-1" />
              <button className="btn-ghost min-h-11" onClick={() => setZoom(Math.max(0.5, +(zoom - 0.1).toFixed(2)))}>−</button>
              <span className="text-sm w-12 text-center">{Math.round(zoom * 100)}%</span>
              <button className="btn-ghost min-h-11" onClick={() => setZoom(Math.min(1.6, +(zoom + 0.1).toFixed(2)))}>＋</button>
              <button className="btn-ghost min-h-11" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>Fit</button>
              <button className="btn min-h-11" onClick={() => addScene(scene?.id)}>＋ Scene</button>
            </div>
            <p className="muted text-sm mt-1">Drag the empty canvas to pan. Select a scene to edit it on the right. ⑂ branches an alternative version.</p>
            <div className="vm-ws-canvas"
              onPointerDown={(e) => { if (e.target === e.currentTarget)
                panStart.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; }}
              onPointerMove={(e) => { const s = panStart.current; if (s)
                setPan({ x: s.px + e.clientX - s.x, y: s.py + e.clientY - s.y }); }}
              onPointerUp={() => { panStart.current = null; }}
              onPointerLeave={() => { panStart.current = null; }}>
              <div className="vm-ws-canvas-inner"
                style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}>
                {chapters.map(([ch, scenes]) => <div key={ch} className="mb-6">
                  <p className="vm-ws-chapter">Chapter {ch} · {scenes.length} clip{scenes.length === 1 ? "" : "s"}</p>
                  <div className="vm-ws-grid">
                    {scenes.map((s) => {
                      const idx = project.scenes.findIndex((x) => x.id === s.id);
                      return <button key={s.id} onClick={() => setSel(s.id)}
                        className={`vm-ws-scene ${scene?.id === s.id ? "vm-ws-scene-on" : ""}`}>
                        {s.videoUrl ? <video src={s.videoUrl} muted preload="metadata" className="vm-ws-scenethumb" />
                          : <span className="vm-ws-scenethumb vm-ws-thumb-empty">{s.status === "generating" ? "⏳ Generating…" : "🎬 No video yet"}</span>}
                        <span className="vm-ws-scenemeta">
                          <b>#{idx + 1} {s.title}</b>
                          <span className={`vm-ws-status vm-ws-${s.status}`}>{s.status}</span>
                        </span>
                        <span className="muted text-xs line-clamp-2 text-left">{s.prompt || "Write the scene prompt…"}</span>
                        <span className="muted text-xs">{s.duration}s · {s.ratio}</span>
                      </button>;
                    })}
                  </div>
                </div>)}
              </div>
            </div>

            {/* timeline */}
            <div className="vm-ws-timeline" aria-label="Scene timeline">
              <div className="flex items-center gap-3 flex-wrap">
                <b>Timeline</b><span className="muted text-sm">Drag clips to reorder · {done}/{project.scenes.length} rendered</span>
                <span className="vm-ws-bar flex-1 min-w-24"><span style={{ width: (project.scenes.length ? done / project.scenes.length * 100 : 0) + "%" }} /></span>
                <button className="btn-ghost min-h-11" onClick={() => exportProject("script")}>Export script</button>
              </div>
              <div className="vm-ws-track">
                {project.scenes.map((s, i) => <div key={s.id} draggable
                  onDragStart={() => { dragId.current = s.id; }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => moveScene(dragId.current, s.id)}
                  className={`vm-ws-clip ${scene?.id === s.id ? "vm-ws-clip-on" : ""}`}>
                  <button className="vm-ws-clip-main" onClick={() => setSel(s.id)}>
                    {s.videoUrl ? <video src={s.videoUrl} muted preload="metadata" className="vm-ws-clipthumb" />
                      : <span className="vm-ws-clipthumb vm-ws-thumb-empty">Ch{s.chapter}</span>}
                    <span className="text-xs font-bold truncate">#{i + 1} {s.title}</span>
                    <span className="muted text-xs">{s.duration}s · {s.status}</span>
                  </button>
                  <span className="flex gap-1">
                    <button title="Duplicate" aria-label="Duplicate scene" onClick={() => addScene(s.id, s)}>⧉</button>
                    <button title="Branch alternative" aria-label="Branch scene" onClick={() => addScene(s.id, s)}>⑂</button>
                    <button title="Delete" aria-label="Delete scene" onClick={() => deleteScene(s.id)}>✕</button>
                  </span>
                </div>)}
              </div>
            </div>
          </>}
        </section>

        {/* right panel: scene settings + generation */}
        {view === "canvas" && scene && <aside className="vm-ws-right">
          <h2 className="font-black text-lg">Scene Settings</h2>
          <p className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-bold ${configured ? "bg-emerald-400/15 text-emerald-200" : "bg-amber-400/15 text-amber-200"}`}>
            {configured === null ? "Checking AI provider…"
              : configured ? "AI live — PixVerse V6, quote first" : "AI not connected — nothing is charged"}</p>
          <label className="vm-ws-label">Scene title<input className="input" value={scene.title}
            onChange={(e) => patchScene((s) => ({ ...s, title: e.target.value }))} /></label>
          <div className="grid grid-cols-2 gap-2">
            <label className="vm-ws-label">Chapter (1–15)
              <input type="number" min={1} max={15} className="input" value={scene.chapter}
                onChange={(e) => patchScene((s) => ({ ...s, chapter: Math.max(1, Math.min(15, +e.target.value || 1)) }))} /></label>
            <label className="vm-ws-label">Duration
              <select className="input" value={scene.duration}
                onChange={(e) => patchScene((s) => ({ ...s, duration: +e.target.value }))}>
                {[5, 10, 15].map((d) => <option key={d} value={d}>{d}s</option>)}</select></label>
          </div>
          <label className="vm-ws-label">AI prompt<textarea className="input" rows={4} value={scene.prompt}
            placeholder="Describe exactly what happens in this scene…"
            onChange={(e) => { patchScene((s) => ({ ...s, prompt: e.target.value })); setQuote(null); }} /></label>
          <button className="btn-ghost min-h-11 w-fit" onClick={() => scene.prompt &&
            patchScene((s) => ({ ...s, prompt: s.prompt.replace(/\.*$/, "") + ", cinematic lighting, smooth motion, high quality" }))}>
            Enhance prompt</button>
          <label className="vm-ws-label">Negative prompt<input className="input" value={scene.negative}
            onChange={(e) => patchScene((s) => ({ ...s, negative: e.target.value }))} /></label>
          <label className="vm-ws-label">Background<input className="input" value={scene.background}
            placeholder="Rainy neon street at night"
            onChange={(e) => patchScene((s) => ({ ...s, background: e.target.value }))} /></label>
          <label className="vm-ws-label">Camera movement
            <select className="input" value={scene.camera}
              onChange={(e) => patchScene((s) => ({ ...s, camera: e.target.value }))}>
              {["Static", "Slow push-in", "Pull back", "Pan left", "Pan right", "Tracking shot", "Orbit", "Handheld"].map((c) =>
                <option key={c}>{c}</option>)}</select></label>
          <label className="vm-ws-label">Dialogue / voice line<input className="input" value={scene.dialogue}
            placeholder="What the character says (optional)"
            onChange={(e) => patchScene((s) => ({ ...s, dialogue: e.target.value }))} /></label>
          <label className="vm-ws-label">Background music note<input className="input" value={scene.music}
            placeholder="Emotional piano (add in Editor / at upload)"
            onChange={(e) => patchScene((s) => ({ ...s, music: e.target.value }))} /></label>

          <div className="vm-ws-label">Characters in scene
            {project.characters.length === 0
              ? <p className="muted text-sm mt-1">None yet — add them in Character Library.</p>
              : <div className="flex flex-wrap gap-2 mt-1">{project.characters.map((c) => {
                  const on = scene.characterIds.includes(c.id);
                  return <button key={c.id} className={on ? "btn min-h-11" : "btn-ghost min-h-11"}
                    onClick={() => patchScene((s) => ({ ...s, characterIds: on
                      ? s.characterIds.filter((x) => x !== c.id) : [...s.characterIds, c.id] }))}>
                    {on ? "✓ " : ""}{c.name}</button>;
                })}</div>}
          </div>
          <label className="vm-ws-label">Start image URL (image-to-video, optional)
            <input className="input" value={scene.imageUrl} placeholder="https://example.com/start.jpg"
              onChange={(e) => { patchScene((s) => ({ ...s, imageUrl: e.target.value })); setQuote(null); }} /></label>
          {scene.imageUrl.trim() && <img src={scene.imageUrl} alt="Start frame" className="max-h-40 rounded-xl object-contain" />}
          <div className="grid grid-cols-2 gap-2">
            <label className="vm-ws-label">Model
              <select className="input" value="pixverse" disabled><option value="pixverse">PixVerse V6</option></select></label>
            <label className="vm-ws-label">Aspect ratio
              <select className="input" value={scene.ratio}
                onChange={(e) => patchScene((s) => ({ ...s, ratio: e.target.value }))}>
                {["9:16", "16:9", "1:1"].map((r) => <option key={r}>{r}</option>)}</select></label>
          </div>
          <p className="muted text-xs">Resolution is set by the provider for the chosen format and duration; the exact credit cost is quoted before you confirm.</p>

          {configured
            ? !quote
              ? <button className="btn min-h-12 w-full" disabled={busy} onClick={getQuote}>
                  {busy ? "Quoting…" : "Get free cost quote"}</button>
              : <div className="flex gap-2">
                  <button className="btn min-h-12 flex-1" disabled={busy || !quote.withinCap} onClick={generate}>
                    {busy ? "Generating…" : `Confirm & generate (${quote.userCreditCost} credits)`}</button>
                  <button className="btn-ghost min-h-12" disabled={busy}
                    onClick={() => { setQuote(null); setMsg(""); }}>Cancel</button>
                </div>
            : <Link className="btn min-h-12 w-fit" href="/editor">Open free AI Editor</Link>}
          {(busy || progress > 0) && <div aria-label="Generation progress">
            <div className="vm-ws-bar"><div style={{ width: progress + "%" }} /></div>
            <p className="muted text-sm mt-1">{progress}%</p></div>}
          {scene.videoUrl && <><video src={scene.videoUrl} controls className="w-full max-h-80 rounded-xl" />
            <a className="btn min-h-11 w-fit" href={scene.videoUrl} download>Download scene</a></>}
          <div className="flex gap-2 flex-wrap pt-2 border-t border-white/10">
            <button className="btn-ghost min-h-11" onClick={() => addScene(scene.id, scene)}>⑂ Branch alt</button>
            <button className="btn-ghost min-h-11" onClick={() => deleteScene(scene.id)}>Delete scene</button>
          </div>
        </aside>}
      </div>
    </main>
  );
}

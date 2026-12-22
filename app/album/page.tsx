"use client";
import { useEffect, useState } from "react";
type Photo = { id: string; src: string }; type Pick = "yes" | "no";
export default function Album() {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const load = async () => { const r = await fetch("/api/album"); if (r.ok) setPhotos((await r.json()).photos) };
  useEffect(() => { load() }, []);
  async function call(method: string, body: object) {
    setBusy(true); setMsg("");
    const r = await fetch("/api/album", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false); if (!r.ok) setMsg((await r.json()).error); return r.ok;
  }
  if (!photos) return <main className="sec max-w-sm"><h2>Client Login</h2>
    <form onSubmit={async e => { e.preventDefault(); if (await call("POST", { code: new FormData(e.currentTarget).get("code") })) load() }} className="grid gap-4">
      <input name="code" type="password" required placeholder="Album access code" className="field" /><button disabled={busy} className="btn">Open my album</button><p role="alert" className="text-accent">{msg}</p></form></main>;
  const ids = Object.keys(picks).filter(k => picks[k] === "yes");
  const left = photos.length - Object.keys(picks).length;
  return <main className="sec"><h2>Choose your album photos</h2>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{photos.map(p => <figure key={p.id} className={`rounded-xl border-2 p-2 ${picks[p.id] === "yes" ? "border-accent" : "border-line"}`}>
      <img src={p.src} alt={p.id} className={`rounded-lg ${picks[p.id] === "no" ? "opacity-40" : ""}`} />
      <div className="mt-2 flex justify-center gap-2">{(["yes", "no"] as Pick[]).map(v => <button key={v} aria-pressed={picks[p.id] === v} className={`ghost text-sm ${picks[p.id] === v ? "!bg-ink !text-white" : ""}`}
        onClick={() => setPicks(s => { const c = { ...s }; if (c[p.id] === v) delete c[p.id]; else c[p.id] = v; return c })}>{v === "yes" ? "Select" : "Discard"}</button>)}</div>
    </figure>)}</div>
    <div className="sticky bottom-0 mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-line bg-white p-4">
      <span aria-live="polite">{ids.length} selected, {left} remaining</span>
      <button className="btn" disabled={busy || !ids.length} onClick={async () => { if (await call("PUT", { ids })) setMsg("Selection sent for album design.") }}>Confirm Selection</button>
      <span role="status" className="text-accent">{msg}</span></div>
  </main>;
}
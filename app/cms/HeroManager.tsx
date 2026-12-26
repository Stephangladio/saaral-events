"use client";
import { useEffect, useState } from "react";
const CATS = ["Wedding", "Birthday", "Ceremony", "Event"];
type Slide = { category: string; title: string; text: string; image_url: string };

function Card({ cat, s }: { cat: string; s?: Slide }) {
    const [url, setUrl] = useState(s?.image_url ?? "");
    const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
    async function save(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget), f = fd.get("file") as File;
        setBusy(true); setMsg("");
        try {
            let image_url = url;
            if (f && f.size) {
                const u = new FormData(); u.append("file", f);
                const r = await fetch("/api/services/upload", { method: "POST", body: u });
                const d = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(d.error || "Image upload failed");
                image_url = d.secure_url; setUrl(image_url);
            }
            if (!image_url) throw new Error("Please choose an image.");
            const r = await fetch("/api/hero", {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ category: cat, title: fd.get("title"), text: fd.get("text"), image_url })
            });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Could not save.");
            setMsg("Saved.");
        } catch (err) { setMsg((err as Error).message); }
        setBusy(false);
    }
    return <form onSubmit={save} className="grid gap-3 rounded-xl border border-line bg-soft p-4">
        <h3 className="font-semibold text-ink">{cat}</h3>
        {url && <img src={url} alt="" className="h-40 w-full rounded-lg object-cover" />}
        <input name="title" required defaultValue={s?.title} placeholder="Headline" className="field" />
        <textarea name="text" required rows={2} defaultValue={s?.text} placeholder="Subtitle" className="field" />
        <label className="ghost cursor-pointer text-center">{url ? "Replace image" : "Choose image"}<input name="file" type="file" accept="image/*" hidden /></label>
        <button disabled={busy} className="btn disabled:opacity-50">Save {cat}</button>
        <p role="status" className="text-sm text-accent">{msg}</p>
    </form>;
}

export default function HeroManager() {
    const [slides, setSlides] = useState<Slide[] | null>(null);
    useEffect(() => { fetch("/api/hero").then(r => r.json()).then(d => setSlides(d.slides ?? [])); }, []);
    if (!slides) return <p className="text-center text-muted">Loading…</p>;
    return <main className="sec max-w-3xl !pt-0"><h2>Hero</h2>
        <div className="grid gap-4 md:grid-cols-2">{CATS.map(c => <Card key={c} cat={c} s={slides.find(x => x.category === c)} />)}</div></main>;
}
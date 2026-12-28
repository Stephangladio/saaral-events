"use client";
import Button from "@/components/Button";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Photo = { id: string; photo_url: string };
type Pick = "yes" | "no";

function PhotoImg({ src, alt, dim }: { src: string; alt: string; dim: boolean }) {
    const [done, setDone] = useState(false);
    const ref = useRef<HTMLImageElement>(null);
    useEffect(() => { if (ref.current?.complete && ref.current.naturalWidth) setDone(true); }, []);
    return (
        <div className={`relative overflow-hidden rounded-lg ${done ? "" : "aspect-[4/3]"}`}>
            {!done && <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-line" />}
            <img ref={ref} src={src} alt={alt} loading="lazy" onLoad={() => setDone(true)} onError={() => setDone(true)}
                className={`rounded-lg transition-opacity duration-500 ${done ? (dim ? "opacity-40" : "opacity-100") : "absolute inset-0 h-full w-full object-cover opacity-0"}`} />
        </div>
    );
}

export default function Album() {
    const { albumId } = useParams<{ albumId: string }>();
    const [photos, setPhotos] = useState<Photo[] | null>(null);
    const [picks, setPicks] = useState<Record<string, Pick>>({});
    const [msg, setMsg] = useState("");
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    const [locked, setLocked] = useState(false);
    const [blocked, setBlocked] = useState("");
    const [cols, setCols] = useState<number>(1);
    const storeKey = `album_picks_${albumId}`;

    const load = async () => {
        setLoading(true); setBlocked("");
        try {
            const r = await fetch(`/api/album?albumId=${albumId}`);
            if (r.ok) { setPhotos((await r.json()).photos); setLocked(false); }
            else if (r.status === 401) setLocked(true);
            else setBlocked((await r.json().catch(() => ({}))).error || "Could not load your album. Please try again.");
        } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [albumId]);
    useEffect(() => {
        const saved = localStorage.getItem(storeKey);
        setPicks(saved ? JSON.parse(saved) : {});
    }, [storeKey]);
    useEffect(() => { localStorage.setItem(storeKey, JSON.stringify(picks)); }, [picks, storeKey]);

    async function call(method: string, body: object) {
        setBusy(true); setMsg("");
        const r = await fetch("/api/album", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        setBusy(false);
        const data = await r.json().catch(() => ({}));
        if (!r.ok) setMsg(data.error || "Error occurred");
        return { ok: r.ok, ...data };
    }

    if (!photos && loading) {
        return (
            <main className="sec" aria-busy="true">
                <h2>Choose your album photos</h2>
                <p role="status" className="sr-only">Loading your photos…</p>
                <div className={`grid ${cols === 1 ? "grid-cols-1" : "grid-cols-2"} gap-4 md:grid-cols-4`}>
                    {Array.from({ length: 8 }, (_, i) => (
                        <figure key={i} className="rounded-xl border-2 border-line p-2">
                            <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-line" />
                            <div className="mt-2 flex justify-center gap-2">
                                <div className="h-8 w-20 animate-pulse rounded-full bg-line" />
                                <div className="h-8 w-20 animate-pulse rounded-full bg-line" />
                            </div>
                        </figure>
                    ))}
                </div>
            </main>
        );
    }

    if (!photos && blocked) {
        return (
            <main className="sec max-w-sm text-center">
                <h2>Album unavailable</h2>
                <p role="alert" className="mb-6 text-accent">{blocked}</p>
                <Link href="/album" className="btn">Back to login</Link>
            </main>
        );
    }

    if (!photos) {
        return (
            <main className="sec max-w-sm">
                <h2>Client Login</h2>
                <form
                    onSubmit={async (e) => {
                        e.preventDefault();
                        const res = await call("POST", { code: new FormData(e.currentTarget).get("code") });
                        if (!res.ok) return;
                        if (res.albumId === albumId) load();
                        else setMsg("That code belongs to a different album.");
                    }}
                    className="grid gap-4"
                >
                    <input name="code" type="password" required placeholder="Album access code" className="field" />
                    <Button type="submit" isLoading={busy} className="btn w-full bg-gradient-to-r from-accent to-[#B45309] px-6 py-3 text-white">Open my album</Button>
                    <p role="alert" className="text-accent">{msg}</p>
                </form>
            </main>
        );
    }

    const ids = Object.keys(picks).filter((k) => picks[k] === "yes");
    const discardedIds = Object.keys(picks).filter((k) => picks[k] === "no");
    const left = photos.length - Object.keys(picks).length;

    return (
        <main className="sec">
            <h2>Choose your album photos</h2>
            <div className="mb-4 flex items-center gap-2 md:hidden">
                <button disabled={cols === 1} onClick={() => setCols(1)} className="ghost text-sm disabled:opacity-50">1 Column</button>
                <button disabled={cols === 2} onClick={() => setCols(2)} className="ghost text-sm disabled:opacity-50">2 Columns</button>
            </div>
            <div className={`grid ${cols === 1 ? "grid-cols-1" : "grid-cols-2"} gap-4 md:grid-cols-4`}>
                {photos.map((p) => (
                    <figure key={p.id} className={`rounded-xl border-2 p-2 ${picks[p.id] === "yes" ? "border-accent" : "border-line"}`}>
                        <PhotoImg src={p.photo_url} alt={p.id} dim={picks[p.id] === "no"} />
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                            {(["yes", "no"] as Pick[]).map((v) => (
                                <button key={v} aria-pressed={picks[p.id] === v}
                                    className={`ghost px-3 py-1 text-sm ${picks[p.id] === v ? "!bg-ink !text-white" : ""}`}
                                    onClick={() => setPicks((s) => { const c = { ...s }; if (c[p.id] === v) delete c[p.id]; else c[p.id] = v; return c; })}>
                                    {v === "yes" ? "Select" : "Discard"}
                                </button>
                            ))}
                        </div>
                    </figure>
                ))}
            </div>
            <div className="sticky bottom-0 mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-line bg-white p-4">
                <span aria-live="polite">{ids.length} selected, {left} remaining</span>
                <Button
                    onClick={async () => {
                        const res = await call("PUT", { albumId, selectedIds: ids, discardedIds });
                        if (res.ok) setMsg("Selection sent for album design.");
                    }}
                    isLoading={busy}
                    disabled={!ids.length}
                    className="btn bg-gradient-to-r from-accent to-[#B45309] px-6 py-3 text-white"
                >
                    Confirm Selection
                </Button>
                <span role="status" className="text-accent">{msg}</span>
            </div>
        </main>
    );
}

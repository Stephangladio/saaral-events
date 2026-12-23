"use client";

import { useEffect, useState } from "react";

type Photo = { id: string; photo_url: string };
type Pick = "yes" | "no";

export default function Album() {
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [albumId, setAlbumId] = useState<string | null>(null);
  const [cols, setCols] = useState<number>(1);

  const load = async (id?: string) => {
    const targetId = id || albumId;
    if (!targetId) return;

    const r = await fetch(`/api/album?albumId=${targetId}`);
    if (r.ok) {
      setPhotos((await r.json()).photos);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const savedPicks = localStorage.getItem("album_picks");
    if (savedPicks) {
      setPicks(JSON.parse(savedPicks));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("album_picks", JSON.stringify(picks));
  }, [picks]);

  async function call(method: string, body: object) {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/album", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setBusy(false);

    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      setMsg(data.error || "Error occurred");
    }
    return { ok: r.ok, ...data };
  }

  if (!photos) {
    return (
      <main className="sec max-w-sm">
        <h2>Client Login</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await call("POST", {
              code: new FormData(e.currentTarget).get("code"),
            });
            if (res.ok && res.albumId) {
              setAlbumId(res.albumId);
              load(res.albumId);
            }
          }}
          className="grid gap-4"
        >
          <input
            name="code"
            type="password"
            required
            placeholder="Album access code"
            className="field"
          />
          <button disabled={busy} className="btn">
            Open my album
          </button>
          <p role="alert" className="text-accent">
            {msg}
          </p>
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
        <button
          disabled={cols === 1}
          onClick={() => setCols(1)}
          className="ghost text-sm disabled:opacity-50"
        >
          1 Column
        </button>
        <button
          disabled={cols === 2}
          onClick={() => setCols(2)}
          className="ghost text-sm disabled:opacity-50"
        >
          2 Columns
        </button>
      </div>
      <div className={`grid ${cols === 1 ? 'grid-cols-1' : 'grid-cols-2'} gap-4 md:grid-cols-4`}>
        {photos.map((p) => (
          <figure
            key={p.id}
            className={`rounded-xl border-2 p-2 ${picks[p.id] === "yes" ? "border-accent" : "border-line"
              }`}
          >
            <img
              src={p.photo_url}
              alt={p.id}
              className={`rounded-lg ${picks[p.id] === "no" ? "opacity-40" : ""
                }`}
            />
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              {(["yes", "no"] as Pick[]).map((v) => (
                <button
                  key={v}
                  aria-pressed={picks[p.id] === v}
                  className={`ghost px-3 py-1 text-sm ${picks[p.id] === v ? "!bg-ink !text-white" : ""
                    }`}
                  onClick={() =>
                    setPicks((s) => {
                      const c = { ...s };
                      if (c[p.id] === v) delete c[p.id];
                      else c[p.id] = v;
                      return c;
                    })
                  }
                >
                  {v === "yes" ? "Select" : "Discard"}
                </button>
              ))}
            </div>
          </figure>
        ))}
      </div>
      <div className="sticky bottom-0 mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-line bg-white p-4">
        <span aria-live="polite">
          {ids.length} selected, {left} remaining
        </span>
        <button
          className="btn"
          disabled={busy || !ids.length}
          onClick={async () => {
            if (!albumId) return;
            const res = await call("PUT", {
              albumId,
              selectedIds: ids,
              discardedIds,
            });
            if (res.ok) {
              setMsg("Selection sent for album design.");
            }
          }}
        >
          Confirm Selection
        </button>
        <span role="status" className="text-accent">
          {msg}
        </span>
      </div>
    </main>
  );
}
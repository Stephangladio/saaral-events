"use client";
import { useEffect, useState } from "react";
import JSZip from "jszip";
import ContentManagers from "./ContentManagers";
import { createClient } from "@/utils/supabase/client";

type Album = { id: string; name: string; access_code: string; count: number; expires_at?: string | null };
type Photo = { id: string; photo_url: string; status?: string };

const send = (url: string, method: string, body: object) =>
  fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const EXPIRY: [string, string][] = [["0", "No expiry"], ["1", "1 day"], ["3", "3 days"], ["7", "7 days"], ["14", "14 days"], ["30", "30 days"]];
const expiryLabel = (d?: string | null) => !d ? "No expiry" : `${new Date(d) <= new Date() ? "Expired" : "Expires"} ${new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`;

export default function CMS() {
  const [albums, setAlbums] = useState<Album[] | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [open, setOpen] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [prog, setProg] = useState<{ done: number; failed: number; total: number } | null>(null);

  async function load() {
    const r = await fetch("/api/cms");
    if (r.status === 401) return setNeedLogin(true);
    if (r.ok) {
      setNeedLogin(false);
      setAlbums((await r.json()).albums);
    } else {
      setMsg((await r.json()).error);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function loadPhotos(a: Album) {
    setOpen(a);
    setPhotos([]);
    setLoadingPhotos(true);
    try {
      const r = await fetch(`/api/album?albumId=${a.id}`);
      if (r.ok) setPhotos((await r.json()).photos);
      else setMsg("Could not load photos.");
    } finally {
      setLoadingPhotos(false);
    }
  }

  async function act(fn: () => Promise<Response>, ok?: () => void) {
    setBusy(true);
    setMsg("");
    const r = await fn();
    setBusy(false);
    if (!r.ok) setMsg((await r.json()).error);
    else ok?.();
    return r.ok;
  }

  async function upload(files: FileList | null) {
    if (!files || !open) return;
    const list = Array.from(files);
    setBusy(true);
    setMsg("");
    setProg({ done: 0, failed: 0, total: list.length });
    let done = 0, failed = 0;
    for (const f of list) {
      const fd = new FormData();
      fd.append("file", f);
      fd.append("albumId", open.id);
      const r = await fetch("/api/upload", { method: "POST", body: fd }).catch(() => null);
      if (r?.ok) done++; else failed++;
      setProg({ done, failed, total: list.length });
    }
    setMsg(failed ? `${done} uploaded, ${failed} failed.` : `${done} photo(s) uploaded.`);
    await loadPhotos(open);
    load();
    setBusy(false);
    setProg(null);
  }

  async function downloadSelected() {
    const selectedPhotos = photos.filter((p) => p.status === "selected");
    if (!selectedPhotos.length || !open) return;

    setBusy(true);
    setMsg("Preparing ZIP file...");

    const zip = new JSZip();
    const safeName = open.name.replace(/\s+/g, "-").toLowerCase();
    const folder = zip.folder(safeName);

    let successCount = 0;

    for (let i = 0; i < selectedPhotos.length; i++) {
      const p = selectedPhotos[i];
      const filename = `photo-${i + 1}.jpg`;
      try {
        const res = await fetch(p.photo_url);
        if (!res.ok) throw new Error("fetch failed");
        const blob = await res.blob();
        folder?.file(filename, blob);
        successCount++;
      } catch {
        // If any photo fails to download, it will be skipped.
      }
    }

    if (successCount === 0) {
      setBusy(false);
      setMsg("Could not download any photos.");
      return;
    }

    try {
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safeName}-selected.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setBusy(false);
      setMsg(`Downloaded ${successCount} photo(s) as ZIP.`);
    } catch {
      setBusy(false);
      setMsg("Failed to generate ZIP file.");
    }
  }

  async function logout() {
    await createClient().auth.signOut(); // the page switches back to the login form
  }

  const shell = (c: React.ReactNode) => (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-2xl font-bold text-ink">Saaral</span>
            <span className="text-sm font-medium uppercase tracking-widest text-muted">CMS</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <a href="/cms/settings" className="text-ink hover:text-accent">Settings</a>
            <a href="/" className="text-ink hover:text-accent">View site</a>
            {albums && !needLogin && (
              <button className="ghost !px-4 !py-1" onClick={logout}>
                Log out
              </button>
            )}
          </div>
        </div>
      </header>
      {c}
    </div>
  );

  if (needLogin)
    return shell(
      <main className="sec max-w-md text-center">
        <h2>Access denied</h2>
        <p>This account isn't set up as a CMS admin.</p>
        <button className="btn mt-6" onClick={logout}>Sign out</button>
      </main>
    );

  if (!albums) return shell(<main className="sec text-center">{msg || "Loading albums…"}</main>);

  if (open) {
    const selectedPhotos = photos.filter((p) => p.status === "selected");

    return shell(
      <main className="sec">
        <button className="ghost mb-6" onClick={() => setOpen(null)}>← All albums</button>
        <h2>{open.name} <span className="text-sm font-normal text-muted">({open.access_code})</span></h2>
        <div className="mb-6 flex flex-wrap items-center justify-center gap-4">
          <label className="btn cursor-pointer">
            Upload photos
            <input type="file" accept="image/*" multiple hidden disabled={busy} onChange={(e) => upload(e.target.files)} />
          </label>
          <div role="status" aria-live="polite" className="w-full max-w-md text-center">
            {prog ? (
              <>
                <p className="text-sm text-ink">Uploaded {prog.done} of {prog.total}{prog.failed ? ` (${prog.failed} failed)` : ""}</p>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-line">
                  <div className="h-2.5 bg-accent transition-all duration-300" style={{ width: `${Math.round(((prog.done + prog.failed) / prog.total) * 100)}%` }} />
                </div>
              </>
            ) : <span className="text-accent">{busy ? "Working…" : msg}</span>}
          </div>
        </div>
        {loadingPhotos ? (
          <div aria-busy="true" className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <figure key={i} className="rounded-xl border border-line p-2">
                <div className="aspect-square w-full animate-pulse rounded-lg bg-line" />
                <div className="mt-2 flex items-center justify-between">
                  <div className="h-4 w-16 animate-pulse rounded bg-line" />
                  <div className="h-7 w-16 animate-pulse rounded-full bg-line" />
                </div>
              </figure>
            ))}
          </div>
        ) : photos.length === 0 ? (
          <p className="text-center text-muted">No photos yet. Upload the first ones above.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {photos.map((p) => (
                <figure
                  key={p.id}
                  className={`rounded-xl border p-2 shadow-sm transition-all ${p.status === "selected"
                    ? "border-2 border-accent ring-2 ring-accent/20"
                    : p.status === "discarded"
                      ? "opacity-40"
                      : "border-line"
                    }`}
                >
                  <img src={p.photo_url} alt="" className="aspect-square w-full rounded-lg object-cover" />
                  <figcaption className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-muted">{p.status ?? "pending"}</span>
                    <button
                      className="ghost !px-3 !py-1"
                      onClick={() =>
                        confirm("Delete this photo?") &&
                        act(() => send("/api/cms/photo", "DELETE", { id: p.id }), () => {
                          setPhotos((s) => s.filter((x) => x.id !== p.id));
                          load();
                        })
                      }
                    >
                      Delete
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>

            {selectedPhotos.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-soft p-4">
                <span className="text-sm text-ink">
                  {selectedPhotos.length} photo(s) marked as <strong>selected</strong>
                </span>
                <button
                  type="button"
                  className="btn"
                  disabled={busy}
                  onClick={downloadSelected}
                >
                  Download Selected ({selectedPhotos.length})
                </button>
              </div>
            )}
          </>
        )}
      </main>
    );
  }

  return shell(
    <>
      <main className="sec max-w-3xl">
        <h2>Client albums</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            const fd = new FormData(f);
            const name = String(fd.get("name") || "").trim();
            const code = String(fd.get("code") || "").trim();
            const r = await act(() => send("/api/cms", "POST", { name, code, expiry_days: fd.get("expiry_days") }), () => {
              setMsg("Album created.");
              load();
            });
            if (r) f.reset();
          }}
          className="mb-8 grid gap-3 sm:grid-cols-[1fr_12rem_auto]"
        >
          <input name="name" required placeholder="Album name (e.g. Karthik & Priya Wedding)" className="field sm:col-span-3" />
          <input name="code" placeholder="Access code (blank = auto)" className="field" />
          <select name="expiry_days" defaultValue="0" aria-label="Album expiry" className="field">
            {EXPIRY.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button disabled={busy} className="btn">Create album</button>
        </form>
        <p role="alert" className="mb-4 text-accent">{msg}</p>
        {albums.length === 0 && <p className="text-center text-muted">No albums yet. Create the first one above.</p>}
        <ul className="grid gap-3">
          {albums.map((a) => (
            <li key={a.id} className="rounded-xl border border-line bg-soft p-4 shadow-sm">
              <form
                className="grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const name = String(fd.get("name") || "").trim();
                  const code = String(fd.get("code") || "").trim();
                  act(() => send("/api/cms", "PATCH", { id: a.id, name, code, expiry_days: fd.get("expiry_days") }), () => {
                    setMsg("Album updated.");
                    load();
                  });
                }}
              >
                <label className="grid gap-1 text-sm text-muted sm:col-span-3">
                  Album name
                  <input name="name" defaultValue={a.name} required className="field text-ink" />
                </label>
                <label className="grid gap-1 text-sm text-muted">
                  Access code
                  <input name="code" defaultValue={a.access_code} required className="field text-ink" />
                </label>
                <label className="grid gap-1 text-sm text-muted">
                  Expiry
                  <select name="expiry_days" defaultValue="" className="field text-ink">
                    <option value="">Keep current</option>
                    {EXPIRY.map(([v, l]) => <option key={v} value={v}>{l === "No expiry" ? "Never expire" : `Expire in ${l}`}</option>)}
                  </select>
                </label>
                <button className="ghost" disabled={busy}>Save</button>
              </form>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                <p className="text-sm text-muted">
                  {a.count} photos · <span className={a.expires_at && new Date(a.expires_at) <= new Date() ? "text-accent" : ""}>{expiryLabel(a.expires_at)}</span>
                </p>
                <div className="flex gap-2">
                  <button className="btn !px-5 !py-2" onClick={() => loadPhotos(a)}>Open</button>
                  <button
                    className="ghost"
                    onClick={() => {
                      const enteredCode = prompt("Enter the album's access code to delete:");
                      if (enteredCode === a.access_code) {
                        act(() => send("/api/cms", "DELETE", { id: a.id }), load);
                      } else if (enteredCode !== null) {
                        alert("Incorrect access code. Album not deleted.");
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <hr className="my-12 border-line" />

        <ContentManagers />
      </main>
    </>
  );
}
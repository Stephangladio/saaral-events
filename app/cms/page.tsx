"use client";
import { useEffect, useState } from "react";
import JSZip from "jszip";
import ServicesManager from "./ServicesManager";

type Album = { id: string; name: string; access_code: string; count: number };
type Photo = { id: string; photo_url: string; status?: string };

const send = (url: string, method: string, body: object) =>
  fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export default function CMS() {
  const [albums, setAlbums] = useState<Album[] | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [open, setOpen] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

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
    const r = await fetch(`/api/album?albumId=${a.id}`);
    if (r.ok) setPhotos((await r.json()).photos);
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
    setBusy(true);
    setMsg("");
    let failed = 0;
    for (const f of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", f);
      fd.append("albumId", open.id);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      if (!r.ok) failed++;
    }
    setBusy(false);
    setMsg(failed ? `${failed} photo(s) failed to upload.` : "Photos uploaded.");
    await loadPhotos(open);
    load();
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
    await send("/api/cms", "POST", { action: "logout" });
    setOpen(null);
    setAlbums(null);
    setMsg("");
    setNeedLogin(true);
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
      <main className="sec max-w-sm">
        <h2>CMS login</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const pw = new FormData(e.currentTarget).get("password");
            await act(() => send("/api/cms", "POST", { action: "login", password: pw }), load);
          }}
          className="grid gap-4"
        >
          <input name="password" type="password" required placeholder="CMS password" className="field" />
          <button disabled={busy} className="btn">Log in</button>
          <p role="alert" className="text-accent">{msg}</p>
        </form>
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
          <span role="status" className="text-accent">{busy ? "Working…" : msg}</span>
        </div>
        {photos.length === 0 ? (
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
            const r = await act(() => send("/api/cms", "POST", { name, code }), () => {
              setMsg("Album created.");
              load();
            });
            if (r) f.reset();
          }}
          className="mb-8 flex flex-wrap gap-3"
        >
          <input name="name" required placeholder="Album name (e.g. Karthik & Priya Wedding)" className="field flex-1" />
          <input name="code" placeholder="Access code (blank = auto)" className="field w-52" />
          <button disabled={busy} className="btn">Create album</button>
        </form>
        <p role="alert" className="mb-4 text-accent">{msg}</p>
        {albums.length === 0 && <p className="text-center text-muted">No albums yet. Create the first one above.</p>}
        <ul className="grid gap-3">
          {albums.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-soft p-4 shadow-sm">
              <form
                className="flex flex-1 flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const name = String(fd.get("name") || "").trim();
                  const code = String(fd.get("code") || "").trim();
                  act(() => send("/api/cms", "PATCH", { id: a.id, name, code }), () => {
                    setMsg("Album updated.");
                    load();
                  });
                }}
              >
                <input name="name" defaultValue={a.name} aria-label="Album name" required className="field flex-1" />
                <input name="code" defaultValue={a.access_code} aria-label="Access code" required className="field w-36" />
                <button className="ghost" disabled={busy}>Save</button>
              </form>
              <span className="text-muted">{a.count} photos</span>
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
            </li>
          ))}
        </ul>

        <hr className="my-12 border-line" />

        <ServicesManager />
      </main>
    </>
  );
}
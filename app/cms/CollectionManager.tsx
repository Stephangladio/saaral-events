"use client";
import { useEffect, useRef, useState } from "react";
export type Field = { name: string; label: string; kind?: "text" | "textarea" | "select"; options?: string[]; optional?: boolean };
export type Config = { title: string; endpoint: string; listKey: string; fields: Field[] };
type Item = Record<string, string> & { id: string; image_url: string };

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData(); fd.append("file", file);
  const r = await fetch("/api/services/upload", { method: "POST", body: fd });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Image upload failed");
  return d.secure_url;
}

export default function CollectionManager({ cfg }: { cfg: Config }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false); const [file, setFile] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const load = async () => { const r = await fetch(cfg.endpoint); if (r.ok) setItems((await r.json())[cfg.listKey]); };
  useEffect(() => { load(); }, [cfg.endpoint]);

  function startEdit(it: Item) {
    setEditing(it);
    setFile("");
    setMsg("");
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function call(method: string, body: object) {
    const r = await fetch(cfg.endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Something went wrong");
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, fd = new FormData(form), f = fd.get("file") as File | null;
    setBusy(true); setMsg("");
    try {
      let image_url = editing?.image_url ?? "";
      if (f && f.size) { setMsg("Uploading image…"); image_url = await uploadImage(f); }
      if (!image_url) throw new Error("Please choose an image.");
      const vals = Object.fromEntries(cfg.fields.map(x => [x.name, String(fd.get(x.name) ?? "").trim()]));
      await call(editing ? "PATCH" : "POST", { ...vals, image_url, id: editing?.id });
      setMsg(editing ? "Changes saved." : "Added."); setEditing(null); setFile(""); form.reset(); load();
    } catch (err) { setMsg((err as Error).message); }
    setBusy(false);
  }
  async function remove(it: Item) {
    if (!confirm("Delete this item?")) return;
    try { await call("DELETE", { id: it.id }); load(); } catch (err) { setMsg((err as Error).message); }
  }

  return <div>
    <form ref={formRef} key={editing?.id ?? "new"} onSubmit={submit} className="mb-8 grid scroll-mt-20 gap-4 rounded-xl border border-line bg-soft p-4">
      <p className="font-semibold text-ink">{editing ? `Editing ${cfg.title}` : `Add to ${cfg.title}`}</p>
      {cfg.fields.map(f => f.kind === "select"
        ? <select key={f.name} name={f.name} required defaultValue={editing?.[f.name] ?? ""} aria-label={f.label} className="field"><option value="" disabled>{f.label}</option>{f.options!.map(o => <option key={o}>{o}</option>)}</select>
        : f.kind === "textarea"
          ? <textarea key={f.name} name={f.name} required={!f.optional} rows={3} defaultValue={editing?.[f.name] ?? ""} placeholder={f.label} className="field" />
          : <input key={f.name} name={f.name} required={!f.optional} defaultValue={editing?.[f.name] ?? ""} placeholder={f.label} className="field" />)}
      <label className="btn cursor-pointer text-center">{editing ? "Replace image (optional)" : "Choose image"}
        <input name="file" type="file" accept="image/*" hidden disabled={busy} onChange={e => setFile(e.target.files?.[0]?.name ?? "")} /></label>
      {file && <p className="text-sm text-muted">Selected: {file}</p>}
      <div className="flex gap-3"><button disabled={busy} className="btn disabled:opacity-50">{editing ? "Save changes" : "Add"}</button>
        {editing && <button type="button" className="ghost" onClick={() => { setEditing(null); setFile(""); setMsg(""); }}>Cancel</button>}</div>
    </form>
    <p role="alert" className="mb-4 text-accent">{msg}</p>
    {!items || !items.length ? <p className="text-center text-muted">Nothing here yet. The website shows sample content until you add your own.</p> :
      <ul className="grid gap-3">{items.map(it => <li key={it.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-soft p-4 shadow-sm">
        <div className="flex min-w-0 items-center gap-4"><img src={it.image_url} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0"><h3 className="truncate font-semibold">{it[cfg.fields[0].name]}</h3>
            {cfg.fields[1] && <p className="line-clamp-2 text-sm text-muted">{it[cfg.fields[1].name]}</p>}</div></div>
        <div className="flex shrink-0 gap-2"><button type="button" className="ghost" onClick={() => startEdit(it)}>Edit</button><button type="button" className="ghost" onClick={() => remove(it)}>Delete</button></div>
      </li>)}</ul>}
  </div>;
}
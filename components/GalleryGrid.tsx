"use client";
import { useState } from "react";
export type GalleryItem = { image_url: string; category: string };
export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [tab, setTab] = useState("All");
  const tabs = ["All", ...Array.from(new Set(items.map(i => i.category)))];
  return <section className="sec"><h2>Gallery</h2>
    <div className="mb-8 flex flex-wrap justify-center gap-2">{tabs.map(t => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)} className={t === tab ? "btn" : "ghost"}>{t}</button>)}</div>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{items.filter(i => tab === "All" || i.category === tab).map((p, i) =>
      <img key={i} loading="lazy" src={p.image_url} alt={p.category} className="aspect-[4/5] w-full rounded-xl object-cover" />)}</div>
  </section>;
}

"use client";
import { useEffect, useState } from "react";
export type Review = { id: string; event_type: string; names: string; quote: string; event_date?: string | null; image_url: string };
const icons: Record<string, string> = { Wedding: "💍", Birthday: "🎂", Corporate: "🎤", Ceremony: "🪔" };
export default function TestimonialsSlider({ items }: { items: Review[] }) {
  const [i, setI] = useState(0);
  const n = items.length, r = items[i % n];
  useEffect(() => { const t = setTimeout(() => setI((i + 1) % n), 6000); return () => clearTimeout(t); }, [i, n]);
  return <section id="testimonials" className="sec"><h2>Testimonials</h2>
    <div key={i} className="grid animate-[fade_.7s_ease] overflow-hidden rounded-2xl border border-line bg-soft md:grid-cols-2">
      <img src={r.image_url} alt={`${r.event_type} celebration`} className="h-full w-full object-cover" />
      <figure className="flex flex-col justify-center p-8"><span className="text-4xl" aria-label={r.event_type}>{icons[r.event_type] ?? "🎉"}</span>
        <blockquote className="my-5 font-serif text-3xl text-ink">“{r.quote}”</blockquote>
        <figcaption><b className="text-ink">{r.names}</b><br /><span className="text-muted">{r.event_type}{r.event_date ? `, ${r.event_date}` : ""}</span></figcaption></figure>
    </div>
    {n > 1 && <div className="mt-6 flex justify-center gap-3"><button className="ghost" aria-label="Previous" onClick={() => setI((i + n - 1) % n)}>←</button><button className="ghost" aria-label="Next" onClick={() => setI((i + 1) % n)}>→</button></div>}
    <style>{`@keyframes fade{from{opacity:0;transform:translateX(24px)}}`}</style>
  </section>;
}

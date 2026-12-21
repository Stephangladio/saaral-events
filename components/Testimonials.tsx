"use client";
import { useEffect, useState } from "react";
import { img, reviews } from "@/lib/data";
export default function Testimonials(){
  const [i,setI]=useState(0);const n=reviews.length;const r=reviews[i];
  useEffect(()=>{const t=setTimeout(()=>setI((i+1)%n),6000);return()=>clearTimeout(t)},[i,n]);
  return <section id="testimonials" className="sec"><h2>Testimonials</h2>
    <div key={i} className="grid animate-[fade_.7s_ease] overflow-hidden rounded-2xl border border-line bg-soft md:grid-cols-2">
      <img src={img(r.seed,800,600)} alt={`${r.type} celebration`} className="h-full w-full object-cover"/>
      <figure className="flex flex-col justify-center p-8"><span className="text-4xl" aria-label={r.type}>{r.icon}</span>
        <blockquote className="my-5 font-serif text-3xl text-ink">“{r.quote}”</blockquote>
        <figcaption><b className="text-ink">{r.names}</b><br/><span className="text-muted">{r.type}, {r.date}</span></figcaption></figure>
    </div>
    <div className="mt-6 flex justify-center gap-3"><button className="ghost" aria-label="Previous" onClick={()=>setI((i+n-1)%n)}>←</button><button className="ghost" aria-label="Next" onClick={()=>setI((i+1)%n)}>→</button></div>
    <style>{`@keyframes fade{from{opacity:0;transform:translateX(24px)}}`}</style>
  </section>;
}

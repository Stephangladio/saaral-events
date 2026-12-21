"use client";
import { useState } from "react";
import { img } from "@/lib/data";
export function Marquee(){
  return <section className="overflow-hidden py-16"><h2>Our moments</h2>
    {[0,1].map(r=><div key={r} className={`marquee mb-4 ${r?"reverse":""}`}>
      {Array.from({length:30},(_,i)=><img key={i} loading="lazy" src={img(`m${r}-${i%15}`,900,600)} alt={i<15?"Event moment":""} className="mr-4 h-44 w-64 rounded-xl object-cover md:h-60 md:w-80"/>)}
    </div>)}
  </section>;
}
const tabs=["All","Weddings","Birthdays","Ceremonies"];
export function Gallery(){
  const [tab,setTab]=useState("All");
  return <section className="sec"><h2>Gallery</h2>
    <div className="mb-8 flex flex-wrap justify-center gap-2">{tabs.map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)} className={t===tab?"btn":"ghost"}>{t}</button>)}</div>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{Array.from({length:9},(_,i)=>({i,c:tabs[i%3+1]})).filter(p=>tab==="All"||p.c===tab).map(p=>
      <img key={p.i} loading="lazy" src={img(`g${p.i}`,600,750)} alt={p.c} className="aspect-[4/5] w-full rounded-xl object-cover"/>)}</div>
  </section>;
}

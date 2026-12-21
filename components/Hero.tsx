"use client";
import { useEffect, useState } from "react";
import { img } from "@/lib/data";
export default function Hero(){
  const [i,setI]=useState(0);
  useEffect(()=>{const t=setTimeout(()=>setI((i+1)%3),5500);return()=>clearTimeout(t)},[i]);
  return <section className="relative flex min-h-[80vh] items-center overflow-hidden">
    {[0,1,2].map(n=><img key={n} src={img(`hero${n}`,1800,1100)} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${n===i?"opacity-100":"opacity-0"}`}/>)}
    <div className="absolute inset-0 bg-white/80 md:bg-transparent md:bg-gradient-to-r md:from-white md:via-white/85 md:to-transparent"/>
    <div className="relative mx-auto w-full max-w-6xl px-5">
      <span className="rounded-full border border-line bg-white px-4 py-1 text-sm text-accent">Saaral Event Management</span>
      <h1 className="mt-5 max-w-xl text-5xl font-bold md:text-7xl">Celebrations, beautifully kept</h1>
      <p className="my-6 max-w-md text-lg">Weddings, birthdays and family ceremonies, planned and run from start to finish.</p>
      <a href="#contact" className="btn">Book Your Event</a>
      <div className="mt-10 flex gap-2">{[0,1,2].map(n=><button key={n} aria-label={`Slide ${n+1}`} onClick={()=>setI(n)} className={`h-2 rounded-full transition-all ${n===i?"w-8 bg-accent":"w-2 bg-muted"}`}/>)}</div>
    </div>
  </section>;
}

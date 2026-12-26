"use client";
import { useEffect, useState } from "react";
export type Slide = { id: string; category: string; title: string; text: string; image_url: string };

export default function HeroSlider({ slides }: { slides: Slide[] }) {
    const [i, setI] = useState(0);
    const n = slides.length, k0 = i % n, s = slides[k0];
    useEffect(() => { if (n < 2) return; const t = setTimeout(() => setI(p => (p + 1) % n), 5500); return () => clearTimeout(t); }, [i, n]);
    return <section className="relative flex min-h-[80vh] items-center overflow-hidden">
        {slides.map((x, k) => <img key={x.id} src={x.image_url} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${k === k0 ? "opacity-100" : "opacity-0"}`} />)}
        <div className="absolute inset-0 bg-white/80 md:bg-transparent md:bg-gradient-to-r md:from-white md:via-white/85 md:to-transparent" />
        <div className="relative mx-auto w-full max-w-6xl px-5">
            <div key={s.id} className="min-h-[19rem] animate-[rise_.8s_ease] motion-reduce:animate-none">
                <span className="rounded-full border border-line bg-white px-4 py-1 text-sm text-accent">Saaral Event Management · {s.category}</span>
                <h1 className="mt-5 max-w-xl text-5xl font-bold md:text-7xl">{s.title}</h1>
                <p className="my-6 max-w-md text-lg">{s.text}</p>
                <a href="#contact" className="btn">Book Your Event</a>
            </div>
            {n > 1 && <div className="mt-6 flex gap-2">{slides.map((x, k) => <button key={x.id} aria-label={`Slide ${k + 1}: ${x.category}`} onClick={() => setI(k)} className={`h-2 rounded-full transition-all ${k === k0 ? "w-8 bg-accent" : "w-2 bg-muted"}`} />)}</div>}
        </div>
    </section>;
}
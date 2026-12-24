"use client";
import { useEffect, useRef, useState } from "react";
import { img, services } from "@/lib/data";

function Row({ t, d, n }: { t: string; d: string; n: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, set] = useState(false);

  useEffect(() => {
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          set(true);
          o.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);

  if (d === "header") {
    return (
      <div
        ref={ref}
        className={`my-12 mx-auto max-w-md rounded-lg bg-stone-100 py-3 px-4 text-center transition duration-700 motion-reduce:transition-none ${on ? "opacity-100" : "translate-y-6 opacity-0"
          }`}
      >
        <h3 className="text-2xl font-semibold md:text-3xl">{t}</h3>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={`grid grid-cols-2 items-center transition duration-700 motion-reduce:transition-none ${on ? "opacity-100" : "translate-y-6 opacity-0"
        }`}
    >
      <div
        className={`flex justify-center p-4 ${n % 2 ? "order-2 border-l border-line" : "border-r border-line"
          }`}
      >
        <img
          loading="lazy"
          src={img(`service${n}`, 400, 400)}
          alt={t}
          className="aspect-square w-full max-w-52 rounded-full object-cover"
        />
      </div>
      <div className={`p-4 md:px-10 ${n % 2 ? "text-right" : ""}`}>
        <h3 className="text-2xl md:text-3xl">{t}</h3>
        <p>{d}</p>
      </div>
    </div>
  );
}

export default function Services() {
  return (
    <section id="services" className="sec">
      <h2>Our services</h2>
      {services.map(([t, d], n) => (
        <Row key={t} t={t} d={d} n={n} />
      ))}
    </section>
  );
}
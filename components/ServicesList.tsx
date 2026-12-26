"use client";
import { useEffect, useRef, useState } from "react";
import { img, services as fallbackServices } from "@/lib/data";

export type ServiceItem = {
    id?: string | number;
    name: string;
    description: string;
    image_url?: string | null;
};

function Row({ t, d, imgUrl, n }: { t: string; d: string; imgUrl?: string | null; n: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const [on, set] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const o = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    set(true);
                    o.disconnect();
                }
            },
            { threshold: 0.3 }
        );
        o.observe(el);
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
                    src={imgUrl || img(`service${n}`, 400, 400)}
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

export default function ServicesList({ items }: { items?: ServiceItem[] }) {
    const list: ServiceItem[] =
        items && items.length > 0
            ? items
            : fallbackServices.map(([name, description], i) => ({
                id: i,
                name,
                description,
                image_url: null,
            }));

    return (
        <>
            {list.map((svc, n) => (
                <Row
                    key={svc.id ?? `${svc.name}-${n}`}
                    t={svc.name}
                    d={svc.description}
                    imgUrl={svc.image_url}
                    n={n}
                />
            ))}
        </>
    );
}
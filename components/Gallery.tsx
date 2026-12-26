import { fetchRows } from "@/lib/content";
import GalleryGrid, { type GalleryItem } from "./GalleryGrid";

const fill = (a: string[]) => { let r = a; while (r.length && r.length < 8) r = [...r, ...a]; return r; };

export async function Marquee() {
  const rows = await fetchRows<{ image_url: string }>("moments", "image_url");
  if (!rows) return null;
  const all = rows.map(r => r.image_url);
  const lines = [all.filter((_, i) => i % 2 === 0), all.filter((_, i) => i % 2 === 1)].map(fill).filter(l => l.length);
  return <section className="overflow-hidden py-16"><h2>Our moments</h2>
    {lines.map((line, r) => <div key={r} className={`marquee mb-4 ${r ? "reverse" : ""}`}>
      {[...line, ...line].map((src, i) => <img key={i} loading="lazy" src={src} alt={i < line.length ? "Event moment" : ""} className="mr-4 h-44 w-64 rounded-xl object-cover md:h-60 md:w-80" />)}
    </div>)}
  </section>;
}

export async function Gallery() {
  const items = await fetchRows<GalleryItem>("gallery", "image_url,category");
  return items ? <GalleryGrid items={items} /> : null;
}
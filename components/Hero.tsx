import { fetchRows } from "@/lib/content";
import HeroSlider, { type Slide } from "./HeroSlider";

export default async function Hero() {
  const cards = await fetchRows<Slide>("hero_cards", "id,category,title,text,image_url");
  if (!cards) return <section className="flex min-h-[80vh] items-center px-5">
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-5xl font-bold md:text-7xl">Saaral Event Management</h1>
      <a href="#contact" className="btn mt-8">Book Your Event</a>
    </div></section>;
  return <HeroSlider slides={cards} />;
}
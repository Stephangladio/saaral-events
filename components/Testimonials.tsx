import { fetchRows } from "@/lib/content";
import TestimonialsSlider, { type Review } from "./TestimonialsSlider";

export default async function Testimonials() {
  const items = await fetchRows<Review>("testimonials", "id,event_type,names,quote,event_date,image_url");
  return items ? <TestimonialsSlider items={items} /> : null;
}
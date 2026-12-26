import { makeCrud } from "@/lib/crud";
const h = makeCrud("testimonials", ["event_type", "names", "quote", "event_date", "image_url"], "testimonials");
export const GET = h.GET;
export const POST = h.POST;
export const PATCH = h.PATCH;
export const DELETE = h.DELETE;
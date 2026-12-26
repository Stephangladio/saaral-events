import { makeCrud } from "@/lib/crud";
const h = makeCrud("hero_cards", ["category", "title", "text", "image_url"], "cards");
export const GET = h.GET;
export const POST = h.POST;
export const PATCH = h.PATCH;
export const DELETE = h.DELETE;
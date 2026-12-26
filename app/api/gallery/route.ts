import { makeCrud } from "@/lib/crud";
const h = makeCrud("gallery", ["image_url", "category"], "gallery");
export const GET = h.GET;
export const POST = h.POST;
export const PATCH = h.PATCH;
export const DELETE = h.DELETE;

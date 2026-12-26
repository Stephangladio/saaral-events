import { makeCrud } from "@/lib/crud";
const h = makeCrud("moments", ["image_url", "caption"], "moments");
export const GET = h.GET;
export const POST = h.POST;
export const PATCH = h.PATCH;
export const DELETE = h.DELETE;

import { createHmac } from "crypto";
import { cookies } from "next/headers";
export const cmsToken = () => process.env.CMS_PASSWORD && process.env.ALBUM_SECRET ? createHmac("sha256", process.env.ALBUM_SECRET).update("cms:" + process.env.CMS_PASSWORD).digest("hex") : null;
export async function cmsAuthed() { const t = cmsToken(); return !!t && (await cookies()).get("cms")?.value === t; }
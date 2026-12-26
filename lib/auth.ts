import { createHmac } from "crypto";
import { cookies } from "next/headers";
export const token = () => process.env.ALBUM_SECRET ? createHmac("sha256", process.env.ALBUM_SECRET).update("album:" + process.env.ALBUM_ACCESS_CODE).digest("hex") : null;
export async function authed() { const t = token(); return !!t && (await cookies()).get("album")?.value === t; }
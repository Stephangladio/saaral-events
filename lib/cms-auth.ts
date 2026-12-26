import { createHmac } from "crypto";
import { createClient } from "@/utils/supabase/server";

// Kept only because the old password action in /api/cms still imports it.
export const cmsToken = () => process.env.CMS_PASSWORD && process.env.ALBUM_SECRET ? createHmac("sha256", process.env.ALBUM_SECRET).update("cms:" + process.env.CMS_PASSWORD).digest("hex") : null;

export async function cmsAuthed() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        return user?.app_metadata?.role === "admin";
    } catch { return false; }
}
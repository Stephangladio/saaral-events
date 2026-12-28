import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createHmac } from "crypto";
import { cmsAuthed } from "@/lib/cms-auth";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const sign = (id: string) => createHmac("sha256", process.env.ALBUM_SECRET!).update("album:" + id).digest("hex");
const expired = (a?: { expires_at?: string | null } | null) => !!a?.expires_at && new Date(a.expires_at) <= new Date();

/** Visitors need the signed cookie from the access-code login; admins (CMS) skip it. Expired albums are closed to visitors. */
async function gate(id: string) {
  const admin = await cmsAuthed();
  if (admin) return null;
  if ((await cookies()).get(`album_${id}`)?.value !== sign(id)) return fail("Please enter your access code.", 401);
  const { data } = await supabase.from("albums").select("expires_at").eq("id", id).single();
  return expired(data) ? fail("This album has expired. Please contact us.", 410) : null;
}

// 1. POST: validate access code, set album cookie
export async function POST(req: Request) {
  try {
    const { code } = await req.json();
    const { data: album, error } = await supabase.from("albums").select("*").eq("access_code", code).single();
    if (error || !album) return fail("That access code is not right.", 401);
    if (expired(album)) return fail("This album has expired. Please contact us.", 410);
    const res = NextResponse.json({ ok: true, albumId: album.id });
    res.cookies.set(`album_${album.id}`, sign(album.id), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 7, path: "/",
    });
    return res;
  } catch {
    return fail("Server error occurred.", 500);
  }
}

// 2. GET: fetch album photos
export async function GET(req: Request) {
  try {
    const albumId = new URL(req.url).searchParams.get("albumId");
    if (!albumId) return fail("Album ID is required.", 400);
    const blocked = await gate(albumId);
    if (blocked) return blocked;
    const { data: photos, error } = await supabase.from("photos").select("*").eq("album_id", albumId);
    if (error) return fail("Failed to fetch photos.", 500);
    return NextResponse.json({ photos });
  } catch {
    return fail("Server error occurred.", 500);
  }
}

// 3. PUT: save selected and discarded photos
export async function PUT(req: Request) {
  try {
    const { albumId, selectedIds, discardedIds, ids } = await req.json();
    const finalSelectedIds = Array.isArray(selectedIds) ? selectedIds : ids;
    if (!albumId) return fail("Album ID is required.", 400);
    const blocked = await gate(albumId);
    if (blocked) return blocked;

    if (Array.isArray(finalSelectedIds) && finalSelectedIds.length > 0) {
      const { error } = await supabase.from("photos").update({ status: "selected" }).eq("album_id", albumId).in("id", finalSelectedIds);
      if (error) return fail("Could not save selected photos.", 500);
    }
    if (discardedIds && discardedIds.length > 0) {
      const { error } = await supabase.from("photos").update({ status: "discarded" }).eq("album_id", albumId).in("id", discardedIds);
      if (error) return fail("Could not save discarded photos.", 500);
    }

    const { error: stampError } = await supabase
      .from("albums")
      .update({ selection_confirmed_at: new Date().toISOString() })
      .eq("id", albumId);
    if (stampError) return fail("Could not record your confirmation.", 500);
    return NextResponse.json({ ok: true, message: "Selection saved." });
  } catch {
    return fail("Server error occurred.", 500);
  }
}

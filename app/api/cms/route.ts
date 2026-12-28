import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cmsAuthed, cmsToken } from "@/lib/cms-auth";

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);
const out = (error: string, status: number) => NextResponse.json({ error }, { status });
const denied = () => out("Please log in.", 401);
const DAYS = [0, 1, 3, 7, 14, 30];
/** Runs set_album_expiry in Postgres: expires_at = now() + interval 'X days' (0 clears it). */
async function setExpiry(id: string, raw: unknown) {
  if (raw === undefined || raw === null || raw === "") return null;
  const days = Number(raw);
  if (!DAYS.includes(days)) return "Invalid expiry period.";
  const { error } = await db.rpc("set_album_expiry", { p_id: String(id), p_days: days });
  return error ? error.message : null;
}

export async function GET() {
  if (!(await cmsAuthed())) return denied();
  const [a, p] = await Promise.all([
    db.from("albums").select("id, name, access_code, expires_at"),
    db.from("photos").select("album_id"),
  ]);
  if (a.error || p.error) return out("Could not load albums.", 500);

  const counts: Record<string, number> = {};
  p.data.forEach((x) => {
    counts[x.album_id] = (counts[x.album_id] || 0) + 1;
  });

  return NextResponse.json({
    albums: a.data.map((x) => ({
      id: x.id,
      name: x.name || `Album ${x.access_code}`,
      access_code: x.access_code,
      expires_at: x.expires_at ?? null,
      count: counts[x.id] || 0,
    })),
  });
}

export async function POST(req: Request) {
  const b = await req.json();

  if (b.action === "logout") {
    const r = NextResponse.json({ ok: true });
    r.cookies.set("cms", "", { maxAge: 0, path: "/" });
    return r;
  }

  if (b.action === "login") {
    const t = cmsToken();
    if (!t) return out("CMS login is not configured yet.", 503);
    if (b.password !== process.env.CMS_PASSWORD) return out("That password is not right.", 401);
    const r = NextResponse.json({ ok: true });
    r.cookies.set("cms", t, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 28800,
      path: "/",
    });
    return r;
  }

  if (!(await cmsAuthed())) return denied();

  const code = String(b.code || Math.random().toString(36).slice(2, 8)).trim();
  const name = String(b.name || "").trim() || `Album ${code}`;

  const { data, error } = await db
    .from("albums")
    .insert([{ name, access_code: code }])
    .select("id, name, access_code")
    .single();

  if (error) {
    if (error.code === "23505") return out("That access code is already used.", 409);
    console.error("Supabase insert error:", error);
    return out(error.message || "Could not create the album.", 500);
  }

  const expiryError = await setExpiry(data.id, b.expiry_days);
  if (expiryError) return out(`Album created, but expiry failed: ${expiryError}`, 500);

  return NextResponse.json({
    album: { id: data.id, name: data.name, access_code: data.access_code, count: 0 },
  });
}

export async function PATCH(req: Request) {
  if (!(await cmsAuthed())) return denied();
  const { id, name, code, expiry_days } = await req.json();
  const cleanCode = String(code || "").trim();
  const cleanName = String(name || "").trim();

  if (!id || !cleanCode || !cleanName) {
    return out("Album name and access code are required.", 400);
  }

  const { error } = await db
    .from("albums")
    .update({ name: cleanName, access_code: cleanCode })
    .eq("id", id);

  if (!error) {
    const expiryError = await setExpiry(id, expiry_days);
    if (expiryError) return out(expiryError, 400);
  }
  return error
    ? out("Could not save. The code may already be used.", 409)
    : NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await cmsAuthed())) return denied();
  const { id } = await req.json();
  await db.from("photos").delete().eq("album_id", id);
  const { error } = await db.from("albums").delete().eq("id", id);
  return error ? out("Could not delete the album.", 500) : NextResponse.json({ ok: true });
}
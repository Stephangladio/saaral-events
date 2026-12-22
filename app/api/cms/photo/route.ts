import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cmsAuthed } from "@/lib/cms-auth";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
export async function DELETE(req: Request) {
  if (!(await cmsAuthed())) return NextResponse.json({ error: "Please log in." }, { status: 401 });
  const { id } = await req.json();
  const { error } = await db.from("photos").delete().eq("id", id);
  return error ? NextResponse.json({ error: "Could not delete the photo." }, { status: 500 }) : NextResponse.json({ ok: true });
}
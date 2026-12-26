import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { cmsAuthed } from "@/lib/cms-auth";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const err = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s });

/** Same shape as /api/services: list is public, changes need the CMS login. */
export function makeCrud(table: string, fields: string[], listKey: string) {
  const pick = (b: Record<string, unknown>) => Object.fromEntries(fields.map(f => [f, b[f]]));
  return {
    GET: async () => {
      const { data, error } = await db.from(table).select("*").order("created_at", { ascending: true });
      return error ? err(error.message) : NextResponse.json({ [listKey]: data });
    },
    POST: async (req: Request) => {
      if (!(await cmsAuthed())) return err("Please log in.", 401);
      const { data, error } = await db.from(table).insert([pick(await req.json())]).select().single();
      return error ? err(error.message) : NextResponse.json({ item: data });
    },
    PATCH: async (req: Request) => {
      if (!(await cmsAuthed())) return err("Please log in.", 401);
      const b = await req.json();
      const { data, error } = await db.from(table).update(pick(b)).eq("id", b.id).select().single();
      return error ? err(error.message) : NextResponse.json({ item: data });
    },
    DELETE: async (req: Request) => {
      if (!(await cmsAuthed())) return err("Please log in.", 401);
      const { id } = await req.json();
      const { error } = await db.from(table).delete().eq("id", id);
      return error ? err(error.message) : NextResponse.json({ success: true });
    },
  };
}

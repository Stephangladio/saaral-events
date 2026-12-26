import { createClient } from "@/utils/supabase/server";
/** Returns rows, or null when the table is empty/missing so callers can show defaults. */
export async function fetchRows<T>(table: string, cols: string): Promise<T[] | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from(table).select(cols).order("created_at", { ascending: true });
    return !error && data && data.length ? (data as unknown as T[]) : null;
  } catch { return null; }
}

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { timingSafeEqual } from "crypto";

export const runtime = "nodejs";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

function authorized(req: Request) {
    const got = Buffer.from(req.headers.get("x-webhook-secret") ?? "");
    const want = Buffer.from(process.env.WEBHOOK_SECRET ?? "");
    return want.length > 0 && got.length === want.length && timingSafeEqual(got, want);
}

async function sendWhatsApp(body: string) {
    const sid = process.env.TWILIO_ACCOUNT_SID!;
    const token = process.env.TWILIO_AUTH_TOKEN!;
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: "POST",
        headers: {
            Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            From: `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`, // e.g. +14155238886 (sandbox)
            To: `whatsapp:${process.env.ADMIN_WHATSAPP_TO}`,      // e.g. +919XXXXXXXXX
            Body: body,
        }),
    });
    if (!res.ok) throw new Error(`Twilio ${res.status}: ${await res.text()}`);
}

export async function POST(req: Request) {
    if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await req.json().catch(() => null);
    const skip = () => NextResponse.json({ ok: true, skipped: true });
    if (payload?.type !== "UPDATE" || payload.table !== "albums") return skip();

    // Only react when the confirmation timestamp actually changed
    const { record, old_record } = payload;
    if (!record?.selection_confirmed_at || record.selection_confirmed_at === old_record?.selection_confirmed_at) return skip();

    const { count } = await db
        .from("photos")
        .select("id", { count: "exact", head: true })
        .eq("album_id", record.id)
        .eq("status", "selected");

    const name = record.name || `Album ${record.access_code}`;
    const message =
        `✅ Selection confirmed\nAlbum: ${name}\nPhotos selected: ${count ?? 0}\n` +
        `Open CMS: ${process.env.NEXT_PUBLIC_SITE_URL}/cms`;

    try {
        await sendWhatsApp(message);
    } catch (e) {
        console.error("WhatsApp send failed:", e);
        return NextResponse.json({ error: "Could not send WhatsApp message." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
}
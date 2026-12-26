import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
    const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ services: data });
}

export async function POST(req: Request) {
    const body = await req.json();
    const { name, description, image_url } = body;

    const { data, error } = await supabase
        .from("services")
        .insert([{ name, description, image_url }])
        .select()
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ service: data });
}

export async function PATCH(req: Request) {
    const body = await req.json();
    const { id, name, description, image_url } = body;

    const { data, error } = await supabase
        .from("services")
        .update({ name, description, image_url })
        .eq("id", id)
        .select()
        .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ service: data });
}

export async function DELETE(req: Request) {
    const body = await req.json();
    const { id } = body;

    const { error } = await supabase
        .from("services")
        .delete()
        .eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
}
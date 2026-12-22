import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        const albumId = formData.get("albumId") as string;

        if (!file || !albumId) {
            return NextResponse.json(
                { error: "File and Album ID are required." },
                { status: 400 }
            );
        }

        const cloudData = new FormData();
        cloudData.append("file", file);
        cloudData.append(
            "upload_preset",
            process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
        );

        const cloudRes = await fetch(
            `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
                method: "POST",
                body: cloudData,
            }
        );

        const cloudJson = await cloudRes.json();
        if (!cloudRes.ok) {
            return NextResponse.json(
                { error: "Failed to upload to Cloudinary." },
                { status: 500 }
            );
        }

        const { error } = await supabase.from("photos").insert([
            {
                album_id: albumId,
                photo_url: cloudJson.secure_url,
            },
        ]);

        if (error) {
            return NextResponse.json(
                { error: "Failed to save photo in Supabase." },
                { status: 500 }
            );
        }

        return NextResponse.json({
            ok: true,
            url: cloudJson.secure_url,
        });
    } catch (err) {
        return NextResponse.json(
            { error: "Internal server error." },
            { status: 500 }
        );
    }
}
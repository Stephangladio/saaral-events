import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
        const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

        // Check if environment variables are properly defined
        if (!cloudName || !uploadPreset) {
            return NextResponse.json(
                { error: "Cloudinary configuration is missing in server environment" },
                { status: 500 }
            );
        }

        const dataToSend = new FormData();
        dataToSend.append("file", file);
        dataToSend.append("upload_preset", uploadPreset);

        const res = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: "POST",
                body: dataToSend,
            }
        );

        const data = await res.json();
        if (!res.ok) {
            return NextResponse.json(
                { error: data.error?.message || "Upload failed" },
                { status: res.status }
            );
        }

        return NextResponse.json({ secure_url: data.secure_url });
    } catch (error: any) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: error.message || "Server error during upload" },
            { status: 500 }
        );
    }
}
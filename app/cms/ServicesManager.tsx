"use client";
import { useState, useEffect } from "react";

type Service = {
    id: string;
    name: string;
    description: string;
    image_url: string;
};

const send = (url: string, method: string, body: object) =>
    fetch(url, {
        method,
        body: JSON.stringify(body),
    });

async function uploadServiceImage(
    file: File,
    onProgress: (percent: number) => void
): Promise<string> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/services/upload");

        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 100);
                onProgress(percent);
            }
        };

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                const data = JSON.parse(xhr.responseText);
                resolve(data.secure_url);
            } else {
                const errorData = tryParseJson(xhr.responseText);
                reject(
                    new Error(
                        errorData.error || `Service image upload failed with status ${xhr.status}`
                    )
                );
            }
        };

        xhr.onerror = () => {
            reject(new Error("Network error during file upload."));
        };

        const fd = new FormData();
        fd.append("file", file);
        fd.append("upload_preset",
            process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);
        xhr.send(fd);
    });
}

function tryParseJson(str: string): any {
    try {
        return JSON.parse(str);
    } catch {
        return {};
    }
}

export default function ServicesManager() {
    const [services, setServices] = useState<Service[] | null>(null);
    const [msg, setMsg] = useState("");
    const [busy, setBusy] = useState(false);

    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);

    async function load() {
        const sr = await fetch("/api/services");
        if (sr.ok) {
            setServices((await sr.json()).services);
        }
    }

    useEffect(() => {
        load();
    }, []);

    async function act(fn: () => Promise<Response>, ok?: () => void) {
        setBusy(true);
        setMsg("");
        const r = await fn();
        setBusy(false);
        if (!r.ok) {
            const err = await r.json().catch(() => ({}));
            setMsg(err.error || "An error occurred");
        } else {
            ok?.();
        }
        return r.ok;
    }

    return (
        <main className="sec max-w-3xl">
            <h2>Services</h2>
            <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    const f = e.currentTarget;
                    const fd = new FormData(f);
                    const name = String(fd.get("name") || "").trim();
                    const description = String(fd.get("description") || "").trim();
                    const file = fd.get("file") as File | null;

                    if (!file || file.size === 0) {
                        setMsg("Please choose your service image.");
                        return;
                    }

                    setMsg("");
                    setBusy(true);
                    setMsg("Uploading image... 0%");
                    setUploadProgress(0);

                    try {
                        const image_url = await uploadServiceImage(file, (percent) => {
                            setUploadProgress(percent);
                            setMsg(`Uploading image... ${percent}%`);
                        });

                        setMsg("Saving service...");
                        const r = await act(
                            () =>
                                send("/api/services", "POST", {
                                    name,
                                    description,
                                    image_url,
                                }),
                            () => {
                                setMsg("Service added.");
                                load();
                                f.reset();
                                setSelectedFileName(null);
                                setUploadProgress(0);
                            }
                        );
                        if (!r && !msg) {
                            setMsg("Failed to save service.");
                        }
                    } catch (error: any) {
                        setMsg(error.message || "Failed to upload image.");
                    } finally {
                        setBusy(false);
                    }
                }}
                className="mb-8 grid gap-4 rounded-xl border border-line bg-soft p-4"
            >
                <input
                    name="name"
                    required
                    placeholder="Service name (e.g. Videography)"
                    className="field"
                />
                <input
                    name="description"
                    required
                    placeholder="Service description"
                    className="field"
                />

                <div className="flex flex-col gap-2">
                    <label className="btn cursor-pointer">
                        Choose Image
                        <input
                            name="file"
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={busy}
                            onChange={(e) => {
                                const targetFile = e.target.files?.[0];
                                if (targetFile) {
                                    setSelectedFileName(
                                        `Selected file: ${targetFile.name} (${Math.round(
                                            targetFile.size / 1024
                                        )} KB)`
                                    );
                                }
                            }}
                        />
                    </label>

                    {selectedFileName && (
                        <p className="text-sm font-medium text-muted">
                            {selectedFileName}
                        </p>
                    )}

                    {(busy || uploadProgress > 0) && (
                        <div className="w-full bg-line rounded-full h-2.5 mt-1 overflow-hidden">
                            <div
                                className="bg-accent h-2.5 transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            ></div>
                        </div>
                    )}
                </div>

                <button disabled={!selectedFileName || busy} className="btn disabled:opacity-50 disabled:cursor-not-allowed"> Add Service </button>
            </form>

            <p role="alert" className="mb-4 text-accent">
                {msg}
            </p>

            {!services || services.length === 0 ? (
                <p className="text-center text-muted">No services yet.</p>
            ) : (
                <ul className="grid gap-3">
                    {services.map((s) => (
                        <li
                            key={s.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-line bg-soft p-4 shadow-sm"
                        >
                            <div className="flex items-center gap-4">
                                <img
                                    src={s.image_url}
                                    alt={s.name}
                                    className="h-20 w-20 rounded-lg object-cover"
                                />
                                <div>
                                    <h3 className="font-semibold">{s.name}</h3>
                                    <p className="text-sm text-muted">{s.description}</p>
                                </div>
                            </div>
                            <button
                                className="ghost"
                                onClick={() => {
                                    if (confirm("Delete this service?")) {
                                        act(
                                            () => send("/api/services", "DELETE", { id: s.id }),
                                            load
                                        );
                                    }
                                }}
                            >
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
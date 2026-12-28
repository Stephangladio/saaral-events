"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";

/** Entry page: validates the access code, then sends the client to their own album URL. */
export default function AlbumEntry() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="sec max-w-sm">
      <h2>Client Login</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true); setMsg("");
          const r = await fetch("/api/album", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: new FormData(e.currentTarget).get("code") }),
          });
          const data = await r.json().catch(() => ({}));
          if (r.ok && data.albumId) router.push(`/album/${data.albumId}`);
          else { setMsg(data.error || "Error occurred"); setBusy(false); }
        }}
        className="grid gap-4"
      >
        <input name="code" type="password" required placeholder="Album access code" className="field" />
        <Button type="submit" isLoading={busy} className="btn w-full bg-gradient-to-r from-accent to-[#B45309] px-6 py-3 text-white">Open my album</Button>
        <p role="alert" className="text-accent">{msg}</p>
      </form>
    </main>
  );
}

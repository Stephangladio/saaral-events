"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Dashboard from "./Dashboard";

export default function CmsPage() {
    const [supabase] = useState(() => createClient());
    const router = useRouter();
    const [signedIn, setSignedIn] = useState<boolean | null>(null);
    const [msg, setMsg] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => setSignedIn(!!data.user));
        const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(!!session?.user));
        return () => sub.subscription.unsubscribe();
    }, [supabase]);

    async function login(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setBusy(true); setMsg("");
        const { error } = await supabase.auth.signInWithPassword({
            email: String(fd.get("email")).trim(),
            password: String(fd.get("password")),
        });
        setBusy(false);
        if (error) return setMsg(error.message);
        router.replace("/cms");
        router.refresh();
    }

    if (signedIn === null) return <main className="sec text-center">Loading…</main>;
    if (signedIn) return <Dashboard />;

    return <div className="min-h-screen bg-white">
        <header className="border-b border-line"><div className="mx-auto flex max-w-6xl items-baseline gap-3 px-5 py-3">
            <span className="font-serif text-2xl font-bold text-ink">Saaral</span>
            <span className="text-sm font-medium uppercase tracking-widest text-muted">CMS</span></div></header>
        <main className="sec max-w-sm"><h2>CMS login</h2>
            <form onSubmit={login} className="grid gap-4">
                <input name="email" type="email" required autoComplete="email" placeholder="Email" className="field" />
                <input name="password" type="password" required autoComplete="current-password" placeholder="Password" className="field" />
                <button disabled={busy} className="btn disabled:opacity-50">{busy ? "Signing in…" : "Log in"}</button>
                <p role="alert" className="text-accent">{msg}</p>
            </form></main>
    </div>;
}
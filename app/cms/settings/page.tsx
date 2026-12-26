"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Note = { ok: boolean; text: string };

export default function Settings() {
    const [supabase] = useState(() => createClient());
    const [email, setEmail] = useState<string | null | undefined>(undefined);
    const [notes, setNotes] = useState<Note[]>([]);
    const [busy, setBusy] = useState(false);

    useEffect(() => { supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null)); }, [supabase]);

    async function save(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget, fd = new FormData(form);
        const current = String(fd.get("current"));
        const newEmail = String(fd.get("email")).trim();
        const pw = String(fd.get("password"));
        const confirm = String(fd.get("confirm"));
        const out: Note[] = [];

        if (!newEmail && !pw) return setNotes([{ ok: false, text: "Enter a new email, a new password, or both." }]);
        if (newEmail && newEmail.toLowerCase() === email?.toLowerCase()) return setNotes([{ ok: false, text: "That is already your email." }]);
        if (pw && pw.length < 8) return setNotes([{ ok: false, text: "The new password must be at least 8 characters." }]);
        if (pw && pw !== confirm) return setNotes([{ ok: false, text: "The new passwords don't match." }]);

        setBusy(true); setNotes([]);
        // Re-check the current password so a left-open session can't be used to take over the account.
        const check = await supabase.auth.signInWithPassword({ email: email!, password: current });
        if (check.error) { setBusy(false); return setNotes([{ ok: false, text: "Your current password is incorrect." }]); }

        if (pw) {
            const { error } = await supabase.auth.updateUser({ password: pw });
            out.push(error ? { ok: false, text: `Password not changed: ${error.message}` } : { ok: true, text: "Password updated." });
        }
        if (newEmail) {
            const { error } = await supabase.auth.updateUser({ email: newEmail }, { emailRedirectTo: `${location.origin}/cms` });
            out.push(error ? { ok: false, text: `Email not changed: ${error.message}` }
                : { ok: true, text: `Confirmation links were sent to ${email} and ${newEmail}. Your email changes only after you confirm, and you keep logging in with ${email} until then.` });
        }
        setNotes(out); setBusy(false);
        if (out.every(n => n.ok)) form.reset();
    }

    if (email === undefined) return <main className="sec text-center">Loading…</main>;
    if (!email) return <main className="sec max-w-sm text-center"><p>Please log in first.</p><a href="/cms" className="btn mt-4">Go to login</a></main>;

    return <div className="min-h-screen bg-white">
        <header className="border-b border-line"><div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
            <div className="flex items-baseline gap-3"><span className="font-serif text-2xl font-bold text-ink">Saaral</span><span className="text-sm font-medium uppercase tracking-widest text-muted">Settings</span></div>
            <a href="/cms" className="text-sm text-ink hover:text-accent">← Back to CMS</a></div></header>
        <main className="sec max-w-md"><h2>Account settings</h2>
            <p className="mb-6 text-center text-muted">Signed in as <b className="text-ink">{email}</b></p>
            <form onSubmit={save} className="grid gap-4">
                <input name="email" type="email" autoComplete="email" placeholder="New email (optional)" className="field" />
                <input name="password" type="password" autoComplete="new-password" placeholder="New password (optional, 8+ characters)" className="field" />
                <input name="confirm" type="password" autoComplete="new-password" placeholder="Confirm new password" className="field" />
                <input name="current" type="password" required autoComplete="current-password" placeholder="Current password (required)" className="field" />
                <button disabled={busy} className="btn disabled:opacity-50">{busy ? "Saving…" : "Save changes"}</button>
                <div role="status" aria-live="polite" className="grid gap-2">{notes.map((n, i) =>
                    <p key={i} className={n.ok ? "text-[#166534]" : "text-accent"}>{n.text}</p>)}</div>
            </form></main>
    </div>;
}
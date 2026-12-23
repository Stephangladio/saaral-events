"use client";
import Link from "next/link";
import { useState } from "react";
export default function Navbar({ isAlbum }: { isAlbum?: boolean }) {
  const [open, setOpen] = useState(false);
  const link = ([t, h]: string[]) => <Link key={t} href={h} onClick={() => setOpen(false)} className="whitespace-nowrap text-ink hover:text-accent">{t}</Link>;
  const left = [["Home", "/"], ["About Us", "/#about"]], right = [["Our Services", "/#services"], ["Testimonials", "/#testimonials"], ["Contact", "/#contact"]];
  const actions = <><Link href="/album" onClick={() => setOpen(false)} className="ghost">My Album Proofing</Link><Link href="/#contact" onClick={() => setOpen(false)} className="btn">Book Your Event</Link></>;
  const logo = <Link href="/"> <img src="/saaral-logo.png" alt="Saaral Logo" width="120" height="40" /> </Link>;

  return <header className={`${isAlbum ? "static" : "sticky"} top-0 z-40 border-b border-line bg-white`}>
    <div className="hidden xl:block px-8 py-3">
      <nav className="grid grid-cols-[1fr_auto_1fr] items-center gap-10"><div className="flex justify-end gap-8">{left.map(link)}</div>{logo}<div className="flex gap-8">{right.map(link)}</div></nav>
      <div className="mt-2 flex justify-center gap-3 text-sm">{actions}</div>
    </div>
    <div className="flex items-center justify-between p-4 xl:hidden">{logo}<button aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)} className="text-2xl text-ink">{open ? "✕" : "☰"}</button></div>
    {open && <nav className="flex flex-col items-center gap-4 border-t border-line p-6 xl:hidden">{[...left, ...right].map(link)}{actions}</nav>}
  </header>;
}

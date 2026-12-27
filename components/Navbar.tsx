"use client";
import Link from "next/link";
import { useState } from "react";
import Button from "./Button";

export default function Navbar({ isAlbum }: { isAlbum?: boolean }) {
  const [open, setOpen] = useState(false);
  const link = ([t, h]: string[]) => (
    <Link
      key={t}
      href={h}
      onClick={() => setOpen(false)}
      className="whitespace-nowrap text-ink hover:text-accent"
    >
      {t}
    </Link>
  );

  const left = [
    ["Home", "/"],
    ["About Us", "/#about"],
  ];
  const right = [
    ["Our Services", "/#services"],
    ["Testimonials", "/#testimonials"],
    ["Contact", "/#contact"],
  ];

  const actions = (
    <>
      <Button
        href="/album"
        onClick={() => setOpen(false)}
      >
        My Album Proofing
      </Button>
      <Button
        href="/#contact"
        onClick={() => setOpen(false)}
        color={true}
      >
        Book Your Event
      </Button>
    </>
  );

  const logo = (
    <Link href="/">
      <img src="/saaral-logo.png" alt="Saaral Logo" width="120" height="40" />
    </Link>
  );

  return (
    <header className={`${isAlbum ? "static" : "sticky"} top-0 z-40 border-b border-line bg-white`}>
      {/* Desktop view */}
      <div className="hidden xl:block px-8 py-3">
        <nav className="grid grid-cols-[1fr_auto_1fr] items-center gap-10">
          <div className="flex justify-end gap-8">{left.map(link)}</div>
          {logo}
          <div className="flex gap-8">{right.map(link)}</div>
        </nav>
        <div className="mt-2 flex justify-center gap-3 text-sm">{actions}</div>
      </div>

      {/* Mobile view */}
      <div className="flex items-center justify-between p-3 xl:hidden">
        {logo}
        <div className="flex items-center gap-2">
          {/* Stacked actions with smaller mobile sizing */}
          <div className="flex flex-col gap-2 md:flex-row md:items-center gap-1.5 text-xs">
            <Link href="/album" onClick={() => setOpen(false)} className="ghost py-1 px-2 text-center text-xs">
              My Album Proofing
            </Link>
            <Link href="/#contact" onClick={() => setOpen(false)} className="btn py-1 px-3 text-center text-xs">
              Book Your Event
            </Link>
          </div>
          <button
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen(!open)}
            className="text-2xl text-ink p-1"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {open && (
        <nav className="flex flex-col items-center gap-4 border-t border-line p-6 xl:hidden">
          {[...left, ...right].map(link)}
        </nav>
      )}
    </header>
  );
}
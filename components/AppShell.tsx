"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isCms = pathname?.startsWith("/cms");
    const isAlbum = pathname?.startsWith("/album");

    return (
        <>
            {!isCms && <Navbar isAlbum={isAlbum} />}
            <main>{children}</main>
            {!isCms && <Footer />}
        </>
    );
}
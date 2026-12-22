"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isCms = pathname?.startsWith("/cms");

    return (
        <>
            {!isCms && <Navbar />}
            <main>{children}</main>
            {!isCms && <Footer />}
        </>
    );
}
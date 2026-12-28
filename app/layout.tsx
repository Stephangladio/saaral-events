// @ts-ignore: Next.js handles this global stylesheet as a side-effect import.
import "./globals.css";
import Script from "next/script";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { AppShell } from "../components/AppShell";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "700"], variable: "--serif" });
const sans = Jost({ subsets: ["latin"], variable: "--sans" });

export const metadata = {
  title: "Saaral Event Management",
  description: "Weddings, birthdays, ceremonies and events, handled from start to finish.",
};

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_MEASUREMENT_ID;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        {GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        )}
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
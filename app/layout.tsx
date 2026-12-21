import "./globals.css";
import { Cormorant_Garamond, Jost } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
const serif=Cormorant_Garamond({subsets:["latin"],weight:["500","700"],variable:"--serif"});
const sans=Jost({subsets:["latin"],variable:"--sans"});
export const metadata={title:"Saaral Event Management",description:"Weddings, birthdays, ceremonies and events, handled from start to finish."};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en" className={`${serif.variable} ${sans.variable}`}><body><Navbar/>{children}<Footer/></body></html>;
}

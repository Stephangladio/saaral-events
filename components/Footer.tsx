import { phone } from "@/lib/data";
export default function Footer(){return <footer className="border-t border-line bg-soft">
  <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 text-center md:grid-cols-3">
    <div><h3 className="text-xl">FOLLOW US</h3><p className="flex justify-center gap-4"><a href="https://instagram.com">Instagram</a><a href="https://facebook.com">Facebook</a><a href="https://youtube.com">YouTube</a></p><a href="mailto:hello@example.com">hello@example.com</a></div>
    <div aria-label="Saaral logo" className="mx-auto flex h-24 w-24 animate-spin items-center justify-center rounded-full border-2 border-dashed border-accent font-serif text-4xl text-accent [animation-duration:14s]">S</div>
    <div><h3 className="text-xl">Reach Us</h3><a href={`tel:+${phone}`}>+{phone}</a></div>
  </div></footer>}

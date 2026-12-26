import { phone } from "@/lib/data";
export default function Footer() {
  return <footer className="border-t border-line bg-soft">
    <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 text-center md:grid-cols-3">
      <div><h3 className="text-xl">FOLLOW US</h3>
        <p className="flex justify-center gap-4">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href="https://www.instagram.com/saaral_digital?utm_source=qr&cnvx=YXV0cjRscXFmNGxt"
          >
            Instagram</a>
          <a target="_blank" href="https://facebook.com">Facebook</a>
          <a target="_blank" href="https://youtube.com">YouTube</a>
        </p>
        <a target="_blank" href="mailto:hello@example.com">hello@example.com</a>
      </div>
      <div role="img" aria-label="Saaral Event Management logo" className="relative mx-auto h-40 w-40">
        <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 h-full w-full animate-spin [animation-duration:20s] motion-reduce:animate-none">
          <defs>
            <path id="saaral-ring" d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
          </defs>
          <text fontSize="18" fontWeight="500" className="font-sans">
            <textPath href="#saaral-ring" textLength="486" lengthAdjust="spacing">SAARAL EVENT MANAGEMENT •</textPath>
          </text>
        </svg>
        <img src="/saaral-s-logo.png" alt="" className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 object-contain" />
      </div>
      <div><h3 className="text-xl">Reach Us</h3><a target="_blank" href={`tel:+${phone}`}>+{phone}</a></div>
    </div></footer>
}

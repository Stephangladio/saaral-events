"use client";
import { phone, services } from "@/lib/data";
export default function Contact() {
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = [...new FormData(e.currentTarget)].map(([k, v]) => `${k}: ${v}`).join("\n");
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }
  return <section id="contact" className="sec max-w-3xl"><h2>Contact us</h2>
    <form onSubmit={send} className="grid gap-4 md:grid-cols-2">
      {[["Name", "text"], ["Email", "email"], ["Phone", "tel"], ["Event date", "date"]].map(([l, t]) => <label key={l} className="text-ink">{l}<input required name={l} type={t} className="field" /></label>)}
      <label className="text-ink md:col-span-2">Event type<select required name="Event type" className="field"><option value="">Choose one</option>
        {services.map((t) => <option key={t}>{t}</option>)}
      </select></label>
      <label className="text-ink md:col-span-2">Message<textarea name="Message" rows={4} className="field" /></label>
      <button className="btn md:col-span-2">Send on WhatsApp</button>
    </form>
    <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" className="fixed bottom-5 right-5 z-50 rounded-full bg-[#166534] px-5 py-3 text-white shadow-lg">💬 WhatsApp</a>
  </section>;
}

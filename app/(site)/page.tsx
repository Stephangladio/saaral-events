import Hero from "@/components/Hero";
import Services from "@/components/Services";
import { Marquee, Gallery } from "@/components/Gallery";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
export default function Home() {
    return <main>
        <Hero />
        <section className="sec text-center">
            <h2>What we do</h2>
            <p className="mx-auto max-w-2xl text-lg leading-relaxed">From the first invitation to the last album page, we handle every detail. Weddings, birthdays, ear piercing and puberty ceremonies, baby showers, Holy Communions, and college and school events are planned with precision and finished with care. Add custom invitations and albums, stall setups and DJ services, and you deal with one trusted team from start to finish.</p>
            <a href="#contact" className="btn mt-8">Book Your Event</a>
        </section>
        <Services /><Marquee /><Gallery />
        <section id="about" className="bg-soft"><div className="sec">
            <h2>About us</h2>
            <p className="mx-auto mb-10 max-w-2xl text-center">Saaral began with a simple belief: a family should be a guest at its own celebration. Our mission is to plan reliably, design creatively and check every detail twice.</p>
            <div className="grid gap-4 md:grid-cols-3">{[["Reliability", "Clear plans, honest quotes and a team that arrives early."], ["Creativity", "Décor designed around your story, not a catalogue."], ["Attention to detail", "Every garland, cue and plate is accounted for."]].map(([t, d]) =>
                <div key={t} className="rounded-xl border border-line bg-white p-6 shadow-sm"><h3 className="text-2xl">{t}</h3><p>{d}</p></div>)}</div>
        </div></section>
        <Testimonials /><Contact />
    </main>
}

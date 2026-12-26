"use client";
import { useState } from "react";
import ServicesManager from "./ServicesManager";
import CollectionManager, { type Config } from "./CollectionManager";

const configs: Record<string, Config> = {
  Hero: {
    title: "Hero Card", endpoint: "/api/hero", listKey: "cards", fields: [
      { name: "category", label: "Card label (e.g. Wedding, Birthday, Anniversary)" },
      { name: "title", label: "Headline" },
      { name: "text", label: "Subtitle", kind: "textarea" }]
  },
  "Our Moments": { title: "Our Moments", endpoint: "/api/moments", listKey: "moments", fields: [{ name: "caption", label: "Caption (optional, for your reference)", optional: true }] },
  Gallery: { title: "Gallery", endpoint: "/api/gallery", listKey: "gallery", fields: [{ name: "category", label: "Category", kind: "select", options: ["Weddings", "Birthdays", "Ceremonies", "Events"] }] },
  Testimonials: {
    title: "Testimonials", endpoint: "/api/testimonials", listKey: "testimonials", fields: [
      { name: "names", label: "Client names" }, { name: "quote", label: "Review", kind: "textarea" },
      { name: "event_type", label: "Event type", kind: "select", options: ["Wedding", "Birthday", "Event", "Ceremony"] },
      { name: "event_date", label: "Event date (e.g. June 2026)", optional: true }]
  },
};

const tabs = ["Hero", "Services", ...Object.keys(configs).filter(k => k !== "Hero")];

export default function ContentManagers() {
  const [tab, setTab] = useState(tabs[0]);
  return <div>
    <div role="tablist" className="mb-8 flex flex-wrap justify-center gap-2">
      {tabs.map(t =>
        <button key={t} role="tab" aria-selected={t === tab} onClick={() => setTab(t)} className={t === tab ? "btn" : "ghost"}>{t}</button>
      )}
    </div>
    {tab === "Services" ? <ServicesManager /> : <main className="sec max-w-3xl !pt-0"><h2>{tab}</h2><CollectionManager key={tab} cfg={configs[tab]} /></main>}
  </div>;
}

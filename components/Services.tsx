import { fetchRows } from "@/lib/content";
import ServicesList, { type Service } from "./ServicesList";

export default async function Services() {
  const items = await fetchRows<Service>("services", "id,name,description,image_url");
  if (!items) return null;
  return <section id="services" className="sec"><h2>Our services</h2><ServicesList items={items} /></section>;
}
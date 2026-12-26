import { createClient } from "@/utils/supabase/server";
import ServicesList, { type ServiceItem } from "./ServicesList";

export default async function Services() {
  let data: ServiceItem[] | null = null;

  try {
    const supabase = await createClient();
    const res = await supabase
      .from("services")
      .select("id, name, description, image_url")
      .order("id", { ascending: true });

    if (!res.error && res.data) {
      data = res.data;
    }
  } catch {
    data = null;
  }

  return (
    <section id="services" className="sec">
      <h2>Our services</h2>
      <ServicesList items={data ?? undefined} />
    </section>
  );
}
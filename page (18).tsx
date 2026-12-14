import Link from "next/link";
import { getServices, loadSite } from "@/lib/content";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import ServiceVisual from "@/components/ServiceVisual";
import { ArrowIcon } from "@/components/Icons";
export const metadata = meta("Our services", "Laboratory tests, screening packages, ultrasound services, general medical check-ups and specialist referrals at AR Ultimate Medical Laboratory in Ikeja, Lagos.", "/services");
export default async function Services() {
  await loadSite(); const services = await getServices();
  return (<>
    <PageHero eyebrow="Our services" title="Care that starts with clear answers." accent="clear" lead="One laboratory in Ikeja. Contact us to ask about availability, preparation and prices." image="centrifuge" />
    <section className="wrap space-y-8 py-10 md:space-y-28 md:py-24">
      {services.map((v, i) => (
        <article key={v.slug} className="grid items-center gap-5 border-b border-[var(--color-line)] pb-8 last:border-0 md:grid-cols-2 md:gap-14 md:border-0 md:pb-0">
          <ServiceVisual i={i} image={v.image} wipe className={`hidden min-h-[16rem] md:grid ${i % 2 ? "md:order-2" : ""}`} />
          <div {...rv(1)}><p className="eyebrow">Service 0{i + 1}</p><h2 className="mt-3 text-2xl md:text-4xl">{v.name}</h2><p className="mt-3 leading-relaxed text-slate-600 md:mt-4 md:text-lg">{v.description}</p><Link href={`/services/${v.slug}`} className="btn btn-navy mt-5 md:mt-6">Service details <ArrowIcon /></Link></div>
        </article>))}
    </section>
  </>);
}

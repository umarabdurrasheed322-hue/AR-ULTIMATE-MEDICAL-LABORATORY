import Link from "next/link";
import { getServices, loadSite } from "@/lib/content";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import CtaPanel from "@/components/CtaPanel";
import ServiceVisual from "@/components/ServiceVisual";
import { ArrowIcon } from "@/components/Icons";
export const metadata = meta("Our services", "Laboratory tests, screening packages, ultrasound services, general medical check-ups and specialist referrals at AR Ultimate Medical Laboratory in Ikeja, Lagos.", "/services");
export default async function Services() {
  await loadSite(); const services = await getServices();
  return (<>
    <PageHero eyebrow="Our services" title="Care that starts with clear answers." accent="clear" lead="One laboratory in Ikeja. Contact us to ask about availability, preparation and prices." image="centrifuge" />
    <section className="wrap space-y-20 py-16 md:space-y-28 md:py-24">
      {services.map((v, i) => (
        <article key={v.slug} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
          <ServiceVisual i={i} image={v.image} wipe className={`min-h-[16rem] ${i % 2 ? "md:order-2" : ""}`} />
          <div {...rv(1)}><p className="eyebrow">Service 0{i + 1}</p><h2 className="mt-3 text-4xl">{v.name}</h2><p className="mt-4 text-lg leading-relaxed text-slate-600">{v.description}</p><Link href={`/services/${v.slug}`} className="btn btn-navy mt-6">Service details <ArrowIcon /></Link></div>
        </article>))}
    </section>
    <CtaPanel />
  </>);
}

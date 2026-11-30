import Link from "next/link";
import { notFound } from "next/navigation";
import { getServices, loadSite } from "@/lib/content";
import { waLink, telLink, phoneDisplay } from "@/config/site";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import ServiceVisual from "@/components/ServiceVisual";
import { ArrowIcon, WhatsAppIcon, PhoneIcon } from "@/components/Icons";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { const { slug } = await params; const v = (await getServices()).find((x) => x.slug === slug); return v ? meta(v.name, v.description, `/services/${v.slug}`) : {}; }
export default async function ServicePage({ params }: P) {
  await loadSite(); const { slug } = await params; const all = await getServices(); const i = all.findIndex((x) => x.slug === slug); if (i < 0) notFound(); const v = all[i];
  return (<>
    <PageHero eyebrow="Our services" title={v.name} lead={v.description} />
    <section className="wrap grid gap-10 py-16 lg:grid-cols-[1.2fr_.8fr]">
      <div>
        <h2 className="text-3xl" {...rv()}>What to ask us</h2>
        <ol className="mt-6 space-y-4">{v.points.map((pt, k) => <li key={pt} className="panel flex items-center gap-4 p-5" {...rv(k)}><span className="num">0{k + 1}</span><span className="text-lg">{pt}</span></li>)}</ol>
        <p className="mt-6 text-sm text-slate-600">Availability, preparation and prices are confirmed by the laboratory.</p>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/tests" className="btn btn-ghost">Test catalogue</Link><Link href="/packages" className="btn btn-ghost">Screening packages</Link></div>
        <h2 className="mt-12 text-2xl">Other services</h2>
        <ul className="mt-4 flex flex-wrap gap-2">{all.filter((x) => x.slug !== v.slug).map((x) => <li key={x.slug}><Link href={`/services/${x.slug}`} className="chip-link">{x.name}</Link></li>)}</ul>
      </div>
      <aside className="stack-a h-fit self-start lg:sticky lg:top-28" data-tilt {...rv(1)}>
        <ServiceVisual i={i} image={v.image} className="!min-h-[11rem]" /><h2 className="mt-5 text-2xl !text-white">Ask about this service</h2>
        <div className="mt-5 grid gap-3">
          <a href={waLink(`Hello, I would like to ask about: ${v.name}`)} className="btn btn-green"><WhatsAppIcon /> WhatsApp us</a>
          <a href={telLink()} className="btn btn-line-light"><PhoneIcon /> {phoneDisplay()}</a>
          <Link href="/appointments" className="btn btn-light">Request an appointment <ArrowIcon /></Link>
        </div>
      </aside>
    </section>
  </>);
}

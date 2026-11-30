import Link from "next/link";
import { getPackages, loadSite } from "@/lib/content";
import { waLink } from "@/config/site";
import { naira } from "@/lib/validate";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import PageHero from "@/components/PageHero";
import CtaPanel from "@/components/CtaPanel";
import { WhatsAppIcon, ArrowIcon } from "@/components/Icons";
export const metadata = meta("Screening packages", "Domestic screening, food handlers, pre-marital, pre-employment and full medical check-up packages at AR Ultimate Medical Laboratory, Ikeja, Lagos.", "/packages");
export default async function Packages() {
  await loadSite(); const packages = await getPackages();
  return (<>
    <PageHero eyebrow="Screening packages" title="Bundled checks, one clear price." accent="clear" lead="Choose a package, see what it includes, and ask the laboratory about it on WhatsApp. Prices are confirmed by the laboratory, and payment is made at the laboratory." image="blood-sample" />
    <section className="wrap space-y-6 py-14">
      {packages.map((p, i) => (
        <article key={p.id} id={p.slug} className="pkg scroll-mt-28" {...rv(Math.min(i, 2))}>
          <div>
            <h2 className="text-3xl">{p.name}</h2>
            {p.description && <p className="mt-2 text-slate-600">{p.description}</p>}
            <div className="mt-4 space-y-2">{p.prices.map((x) => <p key={x.label} className="flex flex-wrap items-baseline gap-x-3"><span className="pkg-price">{naira(x.price)}</span>{x.label && <span className="font-semibold text-navy">{x.label}</span>}</p>)}</div>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a href={waLink(`Hello, I would like to ask about the ${p.name}${p.prices.length === 1 ? "" : ". Which option applies to me?"}`)} className="btn btn-green"><WhatsAppIcon /> Ask on WhatsApp</a>
              <Link href={`/appointments?test=${encodeURIComponent(p.name)}`} className="btn btn-ghost">Request appointment <ArrowIcon /></Link>
            </div>
          </div>
          <div>
            <h3 className="text-xl">Included tests</h3>
            {p.items.length ? <ul className="inc mt-2">{p.items.map((t) => <li key={t.name}>{t.slug ? <Link href={`/tests/${t.slug}`} className="hover:text-green hover:underline">{t.name}</Link> : t.name}</li>)}</ul>
              : <p className="mt-2 text-slate-600">The list of included tests is confirmed by the laboratory. Message us and we will share it.</p>}
          </div>
        </article>))}
      {!packages.length && <p className="text-slate-600">Packages will appear here soon.</p>}
    </section>
    <CtaPanel title="Ask about a package today." />
  </>);
}

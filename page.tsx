import Link from "next/link";
import { siteConfig as s, directionsLink } from "@/config/site";
import { loadSite, getServices, getCatalogue, getPackages, getFaqs } from "@/lib/content";
import { naira } from "@/lib/validate";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import Words from "@/components/Words";
import HeroScene from "@/components/HeroScene";
import ServiceVisual from "@/components/ServiceVisual";
import ServiceIcon from "@/components/art/ServiceIcon";
import PromoBanner from "@/components/PromoBanner";
import { ArrowIcon, PinIcon } from "@/components/Icons";
export const revalidate = 3600;
export const metadata = { ...meta(`${s.name} | Medical laboratory in Ikeja, Lagos`, s.description), title: { absolute: `${s.name} | Medical laboratory in Ikeja, Lagos` } };
const steps = [
  { t: "Choose", d: "Find your test or package in the catalogue." },
  { t: "Request", d: "Send a request on WhatsApp, or call us." },
  { t: "Confirm", d: "We reply to agree a time. Payment is made at the laboratory." },
];
export default async function Home() {
  await loadSite();
  const [services, catalogue, packages, faqs] = await Promise.all([getServices(), getCatalogue(), getPackages(), getFaqs()]);
  return (<>
    <section className="hero">
      <div className="wrap grid items-center gap-8 py-8 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-20">
        <div>
          <p className="eyebrow fade-in">{s.area}, Lagos</p>
          <h1 className="mt-4 text-[2.25rem] leading-[1.03] sm:text-6xl lg:text-7xl"><Words text="Know your health status." accent="health" /></h1>
          <p className="fade-in mt-4 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">Laboratory tests, screening packages, ultrasound and medical check-ups in Agidingbi, {s.area}.</p>
          <div className="fade-in mt-6 flex flex-wrap gap-3">
            <Link href="/tests" className="btn btn-green sm:hidden">Find a test and price <ArrowIcon /></Link>
            <Link href="/appointments" className="btn btn-green hidden sm:inline-flex">Book an appointment <ArrowIcon /></Link>
            <Link href="/tests" className="btn btn-ghost hidden sm:inline-flex">Find a test</Link>
          </div>
        </div>
        <div className="hidden lg:block"><HeroScene /></div>
      </div>
    </section>
    <PromoBanner />

    <section className="bg-mist py-12 md:py-20" aria-labelledby="svc-title">
      <div className="wrap">
        <p className="eyebrow" {...rv()}>Our services</p>
        <h2 id="svc-title" className="mt-3 max-w-2xl text-3xl leading-tight md:text-5xl" {...rv(1)}>{services.length} ways we can help you.</h2>
        <ul className="mt-6 grid gap-2.5 lg:hidden">{services.map((v, i) => (
          <li key={v.slug}><Link href={`/services/${v.slug}`} className="svc-row"><span className="pi"><ServiceIcon i={i} /></span><span className="min-w-0 flex-1"><b>{v.name}</b><small className="line-clamp-2">{v.description}</small></span><ArrowIcon /></Link></li>))}</ul>
        <div className="svc mt-10 hidden lg:grid" {...rv(2)}>
          {services.map((v, i) => <input key={v.slug} type="radio" name="svc" id={`svc-${i}`} defaultChecked={i === 0} className="sr-only" aria-label={v.name} />)}
          <div className="svc-list">{services.map((v, i) => <label key={v.slug} htmlFor={`svc-${i}`} className="svc-tab"><span className="svc-n">0{i + 1}</span><span>{v.name}</span><ArrowIcon /></label>)}</div>
          <div className="svc-panels">{services.map((v, i) => (
            <article key={v.slug} className="svc-panel">
              <ServiceVisual i={i} image={v.image} />
              <div><h3 className="text-3xl">{v.name}</h3><p className="mt-3 leading-relaxed text-slate-600">{v.description}</p>
                <Link href={`/services/${v.slug}`} className="btn btn-navy mt-5">Service details <ArrowIcon /></Link></div>
            </article>))}</div>
        </div>
      </div>
    </section>

    <section className="wrap py-12 md:py-20" aria-labelledby="cat-title">
      <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <p className="eyebrow" {...rv()}>Test catalogue</p>
          <h2 id="cat-title" className="mt-3 text-3xl leading-tight md:text-5xl" {...rv(1)}>Find a test and its price.</h2>
          <form action="/tests" method="get" className="mt-5 flex gap-2" {...rv(2)}><label htmlFor="home-q" className="sr-only">Search tests</label><input id="home-q" name="q" type="search" placeholder="Search, e.g. malaria" className="input" autoComplete="off" /><button type="submit" className="btn btn-green !px-5">Search</button></form>
        </div>
        <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0" {...rv(2)}>{catalogue.map((c) => <li key={c.slug} className="shrink-0"><Link href={`/tests?category=${c.slug}`} className="chip-link">{c.name}</Link></li>)}</ul>
      </div>
    </section>

    {packages.length > 0 && <section className="bg-mist py-12 md:py-20" aria-labelledby="pk-title"><div className="wrap">
      <div className="flex items-end justify-between gap-4"><div><p className="eyebrow" {...rv()}>Screening packages</p><h2 id="pk-title" className="mt-3 text-3xl leading-tight md:text-5xl" {...rv(1)}>Bundled checks, one price.</h2></div><Link href="/packages" className="btn btn-ghost hidden md:inline-flex">All packages <ArrowIcon /></Link></div>
      <ul className="mt-6 grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">{packages.map((p, i) => (
        <li key={p.id} {...rv(Math.min(i, 3))}><Link href={`/packages#${p.slug}`} className="panel flex items-center justify-between gap-3 p-4 transition hover:border-gold sm:block sm:p-5">
          <span className="font-[family-name:var(--font-display)] text-base font-semibold leading-snug text-navy sm:text-xl">{p.name}</span>
          <span className="shrink-0 text-right sm:mt-3 sm:block sm:text-left"><b className="font-[family-name:var(--font-display)] text-lg text-navy sm:text-3xl">{p.prices.length > 1 ? "From " : ""}{naira(Math.min(...p.prices.map((x) => x.price)))}</b></span></Link></li>))}</ul>
      <Link href="/packages" className="btn btn-ghost mt-5 w-full md:hidden">All packages <ArrowIcon /></Link>
    </div></section>}

    <section className="wrap grid gap-8 py-12 md:py-20 lg:grid-cols-[1.1fr_.9fr] lg:items-start lg:gap-14" aria-labelledby="about-title">
      <div>
        <p className="eyebrow" {...rv()}>About the laboratory</p>
        <h2 id="about-title" className="mt-3 text-3xl leading-tight md:text-5xl" {...rv(1)}>Diagnostic care, close to you in {s.area}.</h2>
        <p className="mt-4 leading-relaxed text-slate-600 md:text-lg" {...rv(2)}>{s.name} is a physical diagnostic laboratory in Agidingbi, {s.area}. You can walk in for laboratory tests, ultrasound services, general medical check-ups and screening packages, with specialist referrals when further care is needed.</p>
        <p className="mt-3 leading-relaxed text-slate-600 md:text-lg" {...rv(2)}>Every test and price is listed on this website. Book by WhatsApp or phone and pay at the laboratory. Our mobile team can also visit clients to collect samples and deliver results.</p>
        <Link href="/about" className="mt-5 inline-flex items-center gap-2 font-semibold text-green underline underline-offset-4" {...rv(3)}>More about us <ArrowIcon /></Link>
      </div>
      <div className="stack-a" {...rv(2)}>
        <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-gold"><PinIcon /> Visit us</p>
        <p className="mt-3 font-[family-name:var(--font-display)] text-xl leading-snug">{s.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</p>
        <p className="mt-2 text-sm text-white/70">{s.hours.length ? s.hours.map((h) => `${h.days}: ${h.time}`).join(" · ") : s.hoursNote}</p>
        <a href={directionsLink()} target="_blank" rel="noopener noreferrer" className="btn btn-light mt-4 !min-h-11">Get directions <ArrowIcon /></a>
      </div>
    </section>

    <section className="bg-mist py-12 md:py-20"><div className="wrap">
      <p className="eyebrow" {...rv()}>How it works</p>
      <h2 className="mt-3 text-3xl leading-tight md:text-5xl" {...rv(1)}>Three simple steps.</h2>
      <ol className="tl mt-8" {...rv(1)}>{steps.map((st, i) => <li key={st.t}><span className="num">0{i + 1}</span><h3 className="text-xl md:text-2xl">{st.t}</h3><p className="mt-1 text-sm text-slate-600 md:text-base">{st.d}</p></li>)}</ol>
    </div></section>

    {faqs.length > 0 && <section className="wrap grid gap-6 py-12 md:py-20 lg:grid-cols-[.7fr_1.3fr]">
      <div><p className="eyebrow" {...rv()}>FAQ</p><h2 className="mt-3 text-3xl leading-tight md:text-4xl" {...rv(1)}>Quick answers.</h2><Link href="/faq" className="btn btn-ghost mt-5 hidden lg:inline-flex">All questions <ArrowIcon /></Link></div>
      <div><div className="faq border-t border-[var(--color-line)]" {...rv(1)}>{faqs.slice(0, 4).map((f) => <details key={f.question}><summary>{f.question}<span aria-hidden="true">+</span></summary><p className="pb-5 text-slate-600">{f.answer}</p></details>)}</div>
        <Link href="/faq" className="btn btn-ghost mt-4 w-full lg:hidden">All questions <ArrowIcon /></Link></div>
    </section>}
  </>);
}

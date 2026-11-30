import Link from "next/link";
import { siteConfig as s, waLink, telLink, phoneDisplay, waDisplay, directionsLink } from "@/config/site";
import { loadSite, getServices, getCatalogue, getPackages, getFaqs } from "@/lib/content";
import { naira } from "@/lib/validate";
import { meta } from "@/lib/seo";
import { rv } from "@/lib/fx";
import Words from "@/components/Words";
import HeroScene from "@/components/HeroScene";
import ServiceVisual from "@/components/ServiceVisual";
import Gallery from "@/components/Gallery";
import Campaign from "@/components/Campaign";
import CtaPanel from "@/components/CtaPanel";
import { ArrowIcon, WhatsAppIcon, PinIcon, PhoneIcon } from "@/components/Icons";
export const metadata = { ...meta(`${s.name} | Medical laboratory in Ikeja, Lagos`, s.description), title: { absolute: `${s.name} | Medical laboratory in Ikeja, Lagos` } };
const steps = [
  { t: "Choose what you need", d: "Pick a test or package from the catalogue, or tell us what you are looking for." },
  { t: "Send your request", d: "Your details are written into a WhatsApp message. You press send, or you can simply call." },
  { t: "We reply to confirm", d: "The laboratory replies to agree a time. A request is not a confirmed booking. Payment is made at the laboratory." },
];
export default async function Home() {
  await loadSite();
  const [services, catalogue, packages, faqs] = await Promise.all([getServices(), getCatalogue(), getPackages(), getFaqs()]);
  const testCount = catalogue.reduce((n, c) => n + c.tests.length, 0);
  const why = [
    { t: "Easy to find", d: s.addressLines.join(" ") },
    { t: "Direct contact", d: "Call or message the laboratory on WhatsApp whenever you have a question." },
    { t: "A full test catalogue", d: `${testCount} laboratory tests across ${catalogue.length} categories, searchable on this website.` },
    { t: "Simple requests", d: "Send an appointment request from this website and continue on WhatsApp." },
  ];
  const ribbon = [...services.map((v) => v.short || v.name), "Screening packages", "Ikeja, Lagos", "Call or WhatsApp"];
  return (<>
    <section className="hero">
      <div className="wrap grid items-center gap-8 py-10 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-20">
        <div>
          <p className="eyebrow fade-in">{s.area}, Lagos</p>
          <h1 className="mt-5 text-[2.9rem] leading-[1] sm:text-6xl lg:text-7xl"><Words text="Know your health status." accent="health" /></h1>
          <p className="fade-in mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{s.name} offers laboratory tests, screening packages, ultrasound services, general medical check-ups and specialist referrals in {s.area}, Lagos.</p>
          <div className="fade-in mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/appointments" className="btn btn-green">Book an appointment <ArrowIcon /></Link>
            <a href={waLink("Hello, I would like to make an enquiry.")} className="btn btn-ghost"><WhatsAppIcon /> Chat on WhatsApp</a>
          </div>
          <ul className="fade-in mt-8 flex flex-wrap gap-2 text-sm">{services.map((v) => <li key={v.slug}><Link href={`/services/${v.slug}`} className="chip-link">{v.name}</Link></li>)}</ul>
        </div>
        <div className="order-first lg:order-none"><HeroScene /></div>
      </div>
    </section>
    <div className="marq-wrap" aria-hidden="true"><div className="marq"><span>{ribbon.map((t) => <b key={t} className="font-semibold">{t}</b>)}</span><span>{ribbon.map((t) => <b key={t} className="font-semibold">{t}</b>)}</span></div></div>

    <section className="wrap grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.05fr]">
      <div className="relative">
        <div className="stack-a md:w-[86%]" data-tilt {...rv()}>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-gold"><PinIcon /> Visit us</p>
          <p className="mt-3 font-[family-name:var(--font-display)] text-2xl leading-snug">{s.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</p>
          <a href={directionsLink()} target="_blank" rel="noopener noreferrer" className="btn btn-light mt-5 !min-h-11">Get directions <ArrowIcon /></a>
        </div>
        <div className="stack-b relative z-10 -mt-8 ml-auto w-[92%] md:w-[70%]" data-tilt {...rv(2)}>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-green"><PhoneIcon /> Call or WhatsApp</p>
          <a href={telLink()} className="mt-3 block font-[family-name:var(--font-display)] text-2xl text-navy hover:text-green">{phoneDisplay()}</a>
          <a href={waLink("Hello, I would like to make an enquiry.")} className="block font-[family-name:var(--font-display)] text-2xl text-navy hover:text-green">{waDisplay()}</a>
        </div>
      </div>
      <div>
        <p className="eyebrow" {...rv()}>About the laboratory</p>
        <h2 className="mt-4 text-4xl leading-tight md:text-5xl" {...rv(1)}>A physical laboratory you can visit in {s.area}.</h2>
        <p className="mt-5 text-lg leading-relaxed text-slate-600" {...rv(2)}>{s.name} serves patients and customers in {s.area}, Lagos, bringing laboratory testing, screening packages, ultrasound services, general medical check-ups and specialist referrals together under one name.</p>
        <Link href="/about" className="btn btn-ghost mt-7" {...rv(3)}>More about us <ArrowIcon /></Link>
      </div>
    </section>

    <section className="bg-mist py-16 md:py-24" aria-labelledby="svc-title">
      <div className="wrap">
        <p className="eyebrow" {...rv()}>Our services</p>
        <h2 id="svc-title" className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl" {...rv(1)}>{services.length} ways we can help you.</h2>
        <div className="svc mt-10" {...rv(2)}>
          {services.map((v, i) => <input key={v.slug} type="radio" name="svc" id={`svc-${i}`} defaultChecked={i === 0} className="sr-only" aria-label={v.name} />)}
          <div className="svc-list">{services.map((v, i) => <label key={v.slug} htmlFor={`svc-${i}`} className="svc-tab"><span className="svc-n">0{i + 1}</span><span>{v.name}</span><ArrowIcon /></label>)}</div>
          <div className="svc-panels">{services.map((v, i) => (
            <article key={v.slug} className="svc-panel">
              <ServiceVisual i={i} image={v.image} />
              <div>
                <h3 className="text-3xl">{v.name}</h3><p className="mt-3 leading-relaxed text-slate-600">{v.description}</p>
                <div className="mt-5 flex flex-wrap gap-3"><Link href={`/services/${v.slug}`} className="btn btn-navy">Service details <ArrowIcon /></Link><a href={waLink(`Hello, I would like to ask about: ${v.name}`)} className="btn btn-ghost"><WhatsAppIcon /> Ask on WhatsApp</a></div>
              </div>
            </article>))}</div>
        </div>
      </div>
    </section>

    <Gallery />

    <section className="wrap py-16 md:py-24" aria-labelledby="cat-title">
      <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <p className="eyebrow" {...rv()}>Test catalogue</p>
          <h2 id="cat-title" className="mt-4 text-4xl leading-tight md:text-5xl" {...rv(1)}>Find your test in seconds.</h2>
          <p className="mt-4 text-slate-600" {...rv(2)}>{testCount} laboratory tests with prices, organised by category. Search, open a test, and ask about it on WhatsApp in one tap.</p>
          <form action="/tests" method="get" className="mt-6 flex flex-col gap-3 sm:flex-row" {...rv(3)}><label htmlFor="home-q" className="sr-only">Search tests</label><input id="home-q" name="q" type="search" placeholder="Search tests, e.g. malaria" className="input" autoComplete="off" /><button type="submit" className="btn btn-green">Search</button></form>
        </div>
        <ul className="flex flex-wrap gap-2.5" {...rv(2)}>{catalogue.map((c) => <li key={c.slug}><Link href={`/tests?category=${c.slug}`} className="chip-link">{c.name} <span className="text-slate-500">({c.tests.length})</span></Link></li>)}</ul>
      </div>
    </section>

    {packages.length > 0 && <section className="bg-mist py-16 md:py-24" aria-labelledby="pk-title"><div className="wrap">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow" {...rv()}>Screening packages</p><h2 id="pk-title" className="mt-4 text-4xl leading-tight md:text-5xl" {...rv(1)}>Bundled checks, one price.</h2></div><Link href="/packages" className="btn btn-ghost">All packages <ArrowIcon /></Link></div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{packages.map((p, i) => (
        <li key={p.id} {...rv(i)}><Link href={`/packages#${p.slug}`} className="panel block h-full p-5 transition hover:-translate-y-1 hover:border-gold">
          <h3 className="text-xl">{p.name}</h3><p className="mt-3 font-[family-name:var(--font-display)] text-3xl text-navy">{p.prices.length > 1 ? "From " : ""}{naira(Math.min(...p.prices.map((x) => x.price)))}</p><p className="mt-2 text-sm text-slate-600">{p.items.length ? `${p.items.length} tests included` : "Ask us for the included tests"}</p></Link></li>))}</ul>
    </div></section>}

    <Campaign />

    <section className="navy-sec py-16 md:py-24">
      <div className="wrap relative grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
        <div><p className="eyebrow eyebrow-light" {...rv()}>Why patients start here</p><h2 className="mt-4 text-4xl leading-tight md:text-5xl" {...rv(1)}>Clear, direct and close to you.</h2><p className="mt-5 max-w-sm text-white/75" {...rv(2)}>Only what we can stand behind: where we are, how to reach us and what we offer.</p></div>
        <ol>{why.map((w, i) => <li key={w.t} className="numrow" {...rv(i)}><span className="num">0{i + 1}</span><div><h3>{w.t}</h3><p className="mt-1 text-white/75">{w.d}</p></div></li>)}</ol>
      </div>
    </section>

    <section className="wrap py-16 md:py-24">
      <p className="eyebrow" {...rv()}>Your visit, simplified</p>
      <h2 className="mt-4 max-w-2xl text-4xl leading-tight md:text-5xl" {...rv(1)}>From request to visit in three steps.</h2>
      <ol className="tl mt-12" {...rv(1)}>{steps.map((st, i) => <li key={st.t}><span className="num">0{i + 1}</span><h3 className="text-2xl">{st.t}</h3><p className="mt-2 text-slate-600">{st.d}</p></li>)}</ol>
    </section>

    {faqs.length > 0 && <section className="bg-mist py-16 md:py-24"><div className="wrap grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
      <div><p className="eyebrow" {...rv()}>FAQ</p><h2 className="mt-4 text-4xl leading-tight" {...rv(1)}>Quick answers.</h2><Link href="/faq" className="btn btn-ghost mt-6">All questions <ArrowIcon /></Link></div>
      <div className="faq border-t border-[var(--color-line)]" {...rv(1)}>{faqs.slice(0, 5).map((f) => <details key={f.question}><summary>{f.question}<span aria-hidden="true">+</span></summary><p className="pb-5 text-slate-600">{f.answer}</p></details>)}</div>
    </div></section>}
    <CtaPanel />
  </>);
}

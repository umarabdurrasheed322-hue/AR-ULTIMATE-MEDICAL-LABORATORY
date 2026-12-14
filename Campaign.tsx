import Link from "next/link";
import { getCampaign } from "@/lib/content";
import { waLink } from "@/config/site";
import { naira } from "@/lib/validate";
import { rv } from "@/lib/fx";
import Photo from "./Photo";
import { ArrowIcon, WhatsAppIcon } from "./Icons";
import { CrescentIcon, PromoIcon, HomeVisitIcon, BuildingIcon, ClockSmallIcon } from "./PromoIcons";
/** The seasonal promotion (Admin > Website content). Pricing cards when offers exist, otherwise the simple list layout. Renders nothing when off or outside its dates. */
export default async function Campaign() {
  const c = await getCampaign(); if (!c) return null;
  if (c.offers.length) return (
    <section id="promotion" aria-labelledby="promo-title" className="wrap scroll-mt-24 py-12 md:py-20">
      <div className="promo">
        <i className="promo-moon" aria-hidden="true"><CrescentIcon /></i>
        <div className="promo-head">
          <div {...rv()}>
            <h1 id="promo-title" className="text-3xl leading-tight md:text-5xl">{c.title}</h1>
            <p className="mt-3 max-w-xl text-lg text-slate-600">{c.body}</p>
          </div>
          <figure className="promo-photo hidden md:block" data-reveal="wipe"><div className="par" data-parallax=".04"><Photo k="scientist-m" fill sizes="(min-width: 56rem) 320px, 92vw" className="object-cover" /></div></figure>
        </div>
        <h3 className="promo-h3">Promotional packages</h3>
        <div className="promo-cards">{c.offers.map((o, i) => (
          <article key={o.label} className="pcard" {...rv(i)}>
            <span className="pcard-tag">{c.badge || "Promotion"}</span><h4>{o.label}</h4>
            <div className="pcard-prices">{o.original != null && <s className="old" aria-label={`Original price ${naira(o.original)}`}>{naira(o.original)}</s>}<strong className="new">{naira(o.promo)}</strong></div>
            {o.original != null && o.original > o.promo && <p className="pcard-save">You save {naira(o.original - o.promo)}</p>}
            <div className="pcard-btns">
              <Link href={`/appointments?test=${encodeURIComponent(`${c.title} (${o.label})`)}`} className="btn btn-green">Book Your Test <ArrowIcon /></Link>
            </div>
          </article>))}</div>
        <p className="mt-3"><a href={waLink(`Hello, I would like to ask about the ${c.title}.`)} className="btn btn-ghost w-full sm:w-auto"><WhatsAppIcon /> WhatsApp Enquiry</a></p>
        <div className="promo-lists">
          <div className="panel" {...rv()}><h3>{c.list_title}</h3><ul className="pl">{c.items.map((t) => <li key={t}><span className="pi"><PromoIcon text={t} /></span>{t}</li>)}</ul></div>
          {c.extras.length > 0 && <div className="panel" {...rv(1)}><h3>{c.extras_title}</h3><ul className="pl">{c.extras.map((t) => <li key={t}><span className="pi"><PromoIcon text={t} /></span>{t}</li>)}</ul></div>}
        </div>
        <div className="promo-notes">
          {c.notes.map((n, i) => <p key={n} className="pnote" {...rv(i)}><span className="pi">{i === 0 ? <HomeVisitIcon /> : <BuildingIcon />}</span>{n}</p>)}
          {c.validity && <p className="pnote valid" {...rv(c.notes.length)}><span className="pi"><ClockSmallIcon /></span>{c.validity}</p>}
        </div>
      </div>
    </section>
  );
  const hi = c.highlight.toLowerCase();
  return (
    <section aria-labelledby="campaign-title" className="wrap py-14 md:py-20">
      <div className="camp" {...rv()}>
        <div><p className="eyebrow eyebrow-light">{c.eyebrow}</p>
          <h2 id="campaign-title" className="mt-3 text-4xl leading-tight md:text-6xl">{c.title.split(" ").map((w, i) => <span key={i} className={hi && w.toLowerCase().replace(/\W/g, "") === hi ? "text-mint" : ""}>{w} </span>)}</h2>
          <p className="mt-5 max-w-lg text-lg text-white/80">{c.body}</p></div>
        <div className="camp-ticket" data-tilt><h3 className="text-2xl !text-gold">{c.list_title}</h3>
          <ol className="mt-3">{c.items.map((t, i) => <li key={t}><span className="num">{String(i + 1).padStart(2, "0")}</span><span className="font-semibold text-white">{t}</span></li>)}</ol>
          <Link href="/appointments" className="btn btn-green mt-5 w-full !whitespace-normal text-center">{c.cta_label || "Book an appointment"} <ArrowIcon /></Link></div>
      </div>
    </section>
  );
}

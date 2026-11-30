import Link from "next/link";
import { getCampaign } from "@/lib/content";
import { rv } from "@/lib/fx";
import { ArrowIcon } from "./Icons";
/** Seasonal campaign from the database (admin: Website content). Renders nothing when switched off or outside its dates. */
export default async function Campaign() {
  const c = await getCampaign(); if (!c) return null;
  const hi = c.highlight.toLowerCase();
  return (
    <section aria-labelledby="campaign-title" className="wrap py-14 md:py-20">
      <div className="camp" {...rv()}>
        <div>
          <p className="eyebrow eyebrow-light">{c.eyebrow}</p>
          <h2 id="campaign-title" className="mt-3 text-4xl leading-tight md:text-6xl">{c.title.split(" ").map((w, i) => <span key={i} className={hi && w.toLowerCase().replace(/\W/g, "") === hi ? "text-mint" : ""}>{w} </span>)}</h2>
          <p className="mt-5 max-w-lg text-lg text-white/80">{c.body}</p>
        </div>
        <div className="camp-ticket" data-tilt>
          <h3 className="text-2xl !text-gold">{c.list_title}</h3>
          <ol className="mt-3">{c.items.map((t, i) => <li key={t}><span className="num">{String(i + 1).padStart(2, "0")}</span><span className="font-semibold text-white">{t}</span></li>)}</ol>
          <Link href="/appointments" className="btn btn-green mt-5 w-full !whitespace-normal text-center">{c.cta_label || "Book an appointment"} <ArrowIcon /></Link>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { getCampaign } from "@/lib/content";
import { naira } from "@/lib/validate";
import { rv } from "@/lib/fx";
import { CrescentIcon } from "./PromoIcons";
import { ArrowIcon } from "./Icons";
/** One compact homepage banner. The full offer lives on /promotion. Shows only while a campaign is active. */
export default async function PromoBanner() {
  const c = await getCampaign(); if (!c) return null;
  return (
    <section aria-label="Current promotion" className="wrap py-4 md:py-6">
      <Link href="/promotion" className="pb" {...rv()}>
        <span className="pb-moon"><CrescentIcon /></span>
        <span className="pb-text"><span className="pb-tag block">{c.badge || c.eyebrow || "Promotion"}</span><span className="pb-title block">{c.title}</span>
          {c.offers.length > 0 && <span className="pb-prices">{c.offers.map((o) => <span key={o.label}>{o.label}{o.original != null && <s>{naira(o.original)}</s>} <b>{naira(o.promo)}</b></span>)}</span>}</span>
        <span className="pb-go" aria-hidden="true"><ArrowIcon /></span>
      </Link>
    </section>
  );
}

import { Fragment } from "react";
import Link from "next/link";
import type { PCategory, PTest } from "@/lib/content";
import { siteConfig, waLink, telLink } from "@/config/site";
import { naira } from "@/lib/validate";
import { WhatsAppIcon, PhoneIcon } from "./Icons";
const price = (t: PTest) => (t.price != null ? naira(t.price) : "Ask for price");
/** Searchable, expandable test catalogue. Fully server-rendered; /catalogue.js adds the live search and category filter. */
export default function CatalogueView({ categories, initialCat = "", initialQ = "" }: { categories: PCategory[]; initialCat?: string; initialQ?: string }) {
  const total = categories.reduce((n, c) => n + c.tests.length, 0); let last: string | null | undefined;
  return (
    <div data-cat-root data-initial={initialCat} data-initial-q={initialQ}>
      <div className="cat-bar">
        <div><label className="sr-only" htmlFor="q">Search tests</label><input id="q" data-search type="search" className="input" placeholder="Search tests, e.g. malaria, hepatitis, liver" autoComplete="off" /></div>
        <div><label className="sr-only" htmlFor="cat">Category</label><select id="cat" data-cat-select className="input"><option value="">All categories</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({c.tests.length})</option>)}</select></div>
      </div>
      <p data-count aria-live="polite" className="mt-3 text-sm text-slate-600">{total} tests</p>
      <div className="mt-4 grid gap-3">
        {categories.map((c) => { const head = c.group_name && c.group_name !== last ? <h3 data-group-head={c.group_name} className="grp">{c.group_name}</h3> : null; last = c.group_name;
          return (
            <Fragment key={c.slug}>{head}
              <details className="cat-sec" data-section data-cat={c.slug} data-group={c.group_name ?? ""}>
                <summary><span>{c.name}</span><span className="n"><span data-n>{c.tests.length}</span> tests</span></summary>
                <ul>{c.tests.map((t) => (
                  <li key={t.id} data-test data-slug={t.slug} data-cat={c.slug} data-name={`${t.name} ${t.includes.join(" ")} ${c.name}`.toLowerCase()}>
                    <details className="t"><summary><span className="t-name">{t.name}</span><b className="t-price">{price(t)}</b></summary>
                      <div className="t-body">
                        {t.availability !== "available" && <span className="pill">{t.availability === "unavailable" ? "Temporarily unavailable" : "On request: please ask the laboratory"}</span>}
                        {t.description && <p>{t.description}</p>}
                        {t.includes.length > 0 && <div><p className="font-semibold text-navy">Includes</p><ul className="mt-1 list-disc pl-5">{t.includes.map((i) => <li key={i}>{i}</li>)}</ul></div>}
                        {t.preparation && <p><b className="text-navy">Preparation:</b> {t.preparation}</p>}
                        {t.notes && <p>{t.notes}</p>}
                        <p className="text-xs text-slate-500">Prices are the laboratory&apos;s listed prices. Please confirm with the laboratory before your visit. Payment is made at the laboratory.</p>
                        <div className="btns">
                          <a href={waLink(`Hello, I would like to ask about: ${t.name}`)} className="btn btn-green"><WhatsAppIcon /> Ask on WhatsApp</a>
                          <a href={telLink()} className="btn btn-ghost"><PhoneIcon /> Call</a>
                          <Link href={`/appointments?test=${encodeURIComponent(t.name)}`} className="btn btn-ghost">Request appointment</Link>
                          <Link href={`/tests/${t.slug}`} className="btn btn-ghost">Details</Link>
                        </div>
                      </div></details>
                  </li>))}
                </ul>
              </details>
            </Fragment>); })}
      </div>
      <div data-empty hidden className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center"><p>No tests match your search.</p><p className="mt-1 text-sm text-slate-600">Not listed? The laboratory may still be able to help. Ask on <a className="underline" href={waLink("Hello, I would like to ask whether you offer a test that is not listed.")}>WhatsApp</a> or call {siteConfig.phone}.</p><button type="button" data-clear className="btn btn-ghost mt-4">Clear search and filters</button></div>
    </div>
  );
}

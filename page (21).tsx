import Link from "next/link";
import { notFound } from "next/navigation";
import { getTestBySlug, loadSite } from "@/lib/content";
import { waLink, telLink, phoneDisplay } from "@/config/site";
import { naira } from "@/lib/validate";
import { meta } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import { WhatsAppIcon, PhoneIcon } from "@/components/Icons";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { const { slug } = await params; const t = await getTestBySlug(slug); return t ? meta(t.name, t.description ?? `${t.name} at AR Ultimate Medical Laboratory, Ikeja, Lagos.`, `/tests/${t.slug}`) : {}; }
export default async function TestPage({ params }: P) {
  await loadSite(); const { slug } = await params; const t = await getTestBySlug(slug); if (!t) notFound();
  return (<>
    <PageHero eyebrow={t.cat_name} title={t.name} lead={t.description ?? undefined} />
    <div className="wrap max-w-3xl py-14">
      <p className="font-[family-name:var(--font-display)] text-5xl text-navy">{t.price != null ? naira(t.price) : "Ask for price"}</p>
      <p className="mt-2 text-sm text-slate-600">The laboratory&apos;s listed price. Please confirm with the laboratory before your visit. Payment is made at the laboratory.</p>
      {t.availability !== "available" && <p className="pill mt-4">{t.availability === "unavailable" ? "Temporarily unavailable" : "On request: please ask the laboratory"}</p>}
      {t.includes.length > 0 && <><h2 className="mt-8 text-2xl">Includes</h2><ul className="mt-2 list-disc pl-6 text-slate-700">{t.includes.map((i) => <li key={i}>{i}</li>)}</ul></>}
      <h2 className="mt-8 text-2xl">Preparation</h2><p className="mt-2 text-slate-600">{t.preparation ?? "No preparation instructions have been verified. Ask the laboratory before your visit."}</p>
      {t.notes && <p className="mt-4 text-slate-700">{t.notes}</p>}
      <div className="mt-8 flex flex-wrap gap-3"><a href={waLink(`Hello, I would like to ask about: ${t.name}`)} className="btn btn-green"><WhatsAppIcon /> Ask on WhatsApp</a><a href={telLink()} className="btn btn-ghost"><PhoneIcon /> {phoneDisplay()}</a><Link href={`/appointments?test=${encodeURIComponent(t.name)}`} className="btn btn-ghost">Request appointment</Link><Link href="/tests" className="btn btn-ghost">All tests</Link></div>
    </div>
  </>);
}

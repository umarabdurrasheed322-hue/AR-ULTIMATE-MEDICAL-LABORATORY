/** Read-side queries for the public website. All content comes from the database (edited in /admin). */
import { cache } from "react";
import { q } from "./db";
import { siteConfig } from "@/config/site";

export type PTest = { id: number; slug: string; name: string; description: string | null; preparation: string | null; notes: string | null; includes: string[]; price: number | null; availability: string; cat: string; cat_name: string; group_name: string | null };
export type PCategory = { slug: string; name: string; group_name: string | null; tests: PTest[] };
export type PPackage = { id: number; slug: string; name: string; description: string | null; prices: { label: string; price: number }[]; items: { name: string; slug: string | null }[] };
export type PService = { slug: string; name: string; short: string; description: string; points: string[]; image: string | null };
export type POffer = { label: string; original: number | null; promo: number };
export type PCampaign = { eyebrow: string; title: string; highlight: string; body: string; list_title: string; items: string[]; cta_label: string; badge: string; offers: POffer[]; extras_title: string; extras: string[]; notes: string[]; validity: string };

/** Applies database settings onto siteConfig (global, identical for every visitor) and returns About text. */
export const loadSite = cache(async () => {
  const m: Record<string, string> = Object.fromEntries((await q("select key,value from settings")).map((r) => [r.key, r.value]));
  Object.assign(siteConfig, {
    phone: m.phone || siteConfig.phone, whatsapp: m.whatsapp || siteConfig.whatsapp, email: m.email ?? "",
    addressLines: m.address ? m.address.split("\n").map((l) => l.trim()).filter(Boolean) : siteConfig.addressLines,
    hours: (m.hours ?? "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [d, ...t] = l.split("|"); return { days: d.trim(), time: t.join("|").trim() }; }),
    hoursNote: m.hours_note || siteConfig.hoursNote, social: { facebook: m.facebook ?? "", instagram: m.instagram ?? "", x: m.x ?? "" }, placeholderMode: m.live !== "true",
  });
  return { about: { story: m.about_story ?? "", mission: m.about_mission ?? "", vision: m.about_vision ?? "", values: m.about_values ?? "", team: m.about_team ?? "" } };
});

const mapTest = (r: Record<string, any>): PTest => ({ id: r.id, slug: r.slug, name: r.name, description: r.description, preparation: r.preparation, notes: r.notes, includes: r.includes ?? [], price: r.price, availability: r.availability, cat: r.cat, cat_name: r.cat_name, group_name: r.group_name }); // eslint-disable-line @typescript-eslint/no-explicit-any
const TEST_SQL = "select t.*, c.slug as cat, c.name as cat_name, c.group_name from tests t join categories c on c.id=t.category_id where t.status='published' and c.active";
export const getCatalogue = cache(async (): Promise<PCategory[]> => {
  const cats = await q("select slug,name,group_name from categories where active order by sort_order, name");
  const tests = (await q(TEST_SQL + " order by c.sort_order, t.sort_order, t.name")).map(mapTest);
  return cats.map((c) => ({ slug: c.slug, name: c.name, group_name: c.group_name, tests: tests.filter((t) => t.cat === c.slug) })).filter((c) => c.tests.length);
});
export const getTestBySlug = cache(async (slug: string) => { const r = (await q(TEST_SQL + " and t.slug=$1", [slug]))[0]; return r ? mapTest(r) : null; });
export const getPackages = cache(async (): Promise<PPackage[]> => {
  const pk = await q("select id,slug,name,description from packages where status='published' order by sort_order, id");
  const prices = await q("select package_id,label,price from package_prices order by sort_order,id");
  const items = await q("select i.package_id, coalesce(i.label, t.name) as name, t.slug from package_items i left join tests t on t.id=i.test_id order by i.sort_order, i.id");
  return pk.map((p) => ({ ...(p as { id: number; slug: string; name: string; description: string | null }), prices: prices.filter((x) => x.package_id === p.id).map((x) => ({ label: x.label, price: x.price })), items: items.filter((x) => x.package_id === p.id).map((x) => ({ name: x.name, slug: x.slug })) }));
});
export const getServices = cache(async (): Promise<PService[]> => (await q("select slug,name,short,description,points,image from services where status='published' order by sort_order,id")) as PService[]);
export const getFaqs = cache(async () => (await q("select question,answer from faqs where status='published' order by sort_order,id")) as { question: string; answer: string }[]);
export const getCampaign = cache(async (): Promise<PCampaign | null> => {
  const r = (await q("select * from campaign where id=1 and active and (start_date='' or start_date <= to_char(now() at time zone 'Africa/Lagos','YYYY-MM-DD')) and (end_date='' or end_date >= to_char(now() at time zone 'Africa/Lagos','YYYY-MM-DD'))"))[0];
  return r ? { eyebrow: r.eyebrow, title: r.title, highlight: r.highlight, body: r.body, list_title: r.list_title, items: r.items ?? [], cta_label: r.cta_label, badge: r.badge, offers: r.offers ?? [], extras_title: r.extras_title, extras: r.extras ?? [], notes: r.notes ?? [], validity: r.validity } : null;
});

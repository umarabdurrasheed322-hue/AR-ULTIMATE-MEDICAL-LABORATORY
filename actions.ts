"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { q, tx } from "@/lib/db";
import { requireUser, login, logout } from "@/lib/auth";
import { audit, diff } from "@/lib/audit";
import { clean, req, price, oneOf, lines, isEmail, naira, digitsOnly, type Errors } from "@/lib/validate";
import { slugify } from "@/lib/seed";
import { IMAGE_KEYS } from "@/lib/images";
import { hashPassword, verifyPassword } from "@/lib/password";

export type State = { ok?: boolean; message?: string; errors?: Errors };
const bust = () => revalidatePath("/", "layout"); // makes every public page pick up the change immediately
const fail = (errors: Errors, message = "Please fix the highlighted fields."): State => ({ errors, message });
function go(path: string, key: string, val: string): never { redirect(`${path}?${key}=${encodeURIComponent(val)}`); }
async function uniqueSlug(table: "tests" | "packages" | "services", base: string, ignore = 0) {
  let s = slugify(base), n = 1; while ((await q(`select 1 from ${table} where slug=$1 and id<>$2`, [s, ignore])).length) s = `${slugify(base)}-${++n}`; return s;
}
async function setSettings(obj: Record<string, string>) { for (const [k, v] of Object.entries(obj)) await q("insert into settings(key,value) values($1,$2) on conflict (key) do update set value=excluded.value", [k, v]); }
async function getSettings(keys: string[]) { const m: Record<string, string> = {}; for (const r of await q("select key,value from settings where key = any($1::text[])", [keys])) m[r.key] = r.value; return m; }

/* ---------------- auth ---------------- */
export async function loginAction(_: State, fd: FormData): Promise<State> {
  const email = clean(fd.get("email"), 200), pw = String(fd.get("password") ?? "").slice(0, 200);
  if (!email || !pw) return fail({ email: "Enter your email and password." }, "Enter your email and password.");
  const r = await login(email, pw); if (r.error || !r.user) return { message: r.error };
  await audit(r.user, "login", "auth", r.user.id, r.user.email); redirect("/admin");
}
export async function logoutAction() { await logout(); redirect("/admin/login"); }

/* ---------------- tests ---------------- */
export async function saveTest(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {};
  const id = Number(fd.get("id")) || 0, intent = clean(fd.get("intent"), 10);
  const name = req(e, "name", clean(fd.get("name"), 160), "Test name", 2);
  const category_id = Number(fd.get("category_id")); const cat = (await q("select name from categories where id=$1", [category_id]))[0]; if (!cat) e.category_id = "Choose a category.";
  const p = price(e, "price", clean(fd.get("price"), 20));
  const availability = oneOf(e, "availability", clean(fd.get("availability"), 20), ["available", "unavailable", "on_request"] as const, "availability");
  const description = clean(fd.get("description"), 1500) || null, preparation = clean(fd.get("preparation"), 1500) || null, notes = clean(fd.get("notes"), 800) || null, internal_note = clean(fd.get("internal_note"), 600) || null;
  const includes = lines(clean(fd.get("includes"), 3000), 40, 120);
  if (Object.keys(e).length) return fail(e);
  const status = intent === "draft" ? "draft" : "published";
  const before = id ? (await q("select t.*, c.name as category from tests t join categories c on c.id=t.category_id where t.id=$1", [id]))[0] : undefined;
  if (id && !before) return { message: "That test no longer exists." };
  let tid = id;
  if (id) await q("update tests set name=$2,category_id=$3,price=$4,availability=$5,status=$6,description=$7,preparation=$8,notes=$9,includes=$10::jsonb,internal_note=$11, price_updated_at = case when price is distinct from $4 then now() else price_updated_at end, updated_at=now() where id=$1", [id, name, category_id, p, availability, status, description, preparation, notes, JSON.stringify(includes), internal_note]);
  else tid = (await q("insert into tests(slug,name,category_id,price,availability,status,description,preparation,notes,includes,internal_note,price_updated_at,sort_order) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11, case when $4::int is null then null else now() end, (select coalesce(max(sort_order),0)+1 from tests)) returning id", [await uniqueSlug("tests", name), name, category_id, p, availability, status, description, preparation, notes, JSON.stringify(includes), internal_note]))[0].id;
  const after = { name, category: cat.name, price: p, availability, status, description, preparation, notes, includes, internal_note };
  const changes = diff(before ? { name: before.name, category: before.category, price: before.price, availability: before.availability, status: before.status, description: before.description, preparation: before.preparation, notes: before.notes, includes: before.includes, internal_note: before.internal_note } : undefined, after);
  if (!before || Object.keys(changes).length) await audit(user, !before ? "create" : "price" in changes ? "price_change" : "update", "test", tid, name, changes);
  bust(); go("/admin/tests", "saved", name);
}
export async function quickPrice(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const id = Number(fd.get("id"));
  const p = price(e, "price", clean(fd.get("price"), 20), false); if (e.price) return fail(e, e.price);
  const b = (await q("select name,price,status from tests where id=$1", [id]))[0]; if (!b) return { message: "Test not found." };
  if (b.price === p) return { ok: true, message: "No change." };
  await q("update tests set price=$2, price_updated_at=now(), updated_at=now() where id=$1", [id, p]);
  await audit(user, "price_change", "test", id, b.name, { price: { from: b.price, to: p } }); bust();
  return { ok: true, message: b.status === "published" ? `Saved ${naira(p)}. Live on the website.` : `Saved ${naira(p)}. (Not public: ${b.status})` };
}
export async function setTestStatus(fd: FormData) {
  const user = await requireUser(); const id = Number(fd.get("id")), st = clean(fd.get("status"), 12);
  if (!["published", "draft", "inactive"].includes(st)) return;
  const b = (await q("select name,status from tests where id=$1", [id]))[0]; if (!b || b.status === st) return;
  await q("update tests set status=$2, updated_at=now() where id=$1", [id, st]); await audit(user, "status", "test", id, b.name, { status: { from: b.status, to: st } }); bust(); go("/admin/tests", "saved", b.name);
}
export async function deleteTest(fd: FormData) {
  const user = await requireUser(); const id = Number(fd.get("id")); const b = (await q("select name,price from tests where id=$1", [id]))[0]; if (!b) return;
  await q("delete from tests where id=$1", [id]); await audit(user, "delete", "test", id, b.name, { price: { from: b.price, to: null } }); bust(); go("/admin/tests", "deleted", b.name);
}

/* ---------------- categories ---------------- */
export async function saveCategory(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const id = Number(fd.get("id")) || 0;
  const name = req(e, "name", clean(fd.get("name"), 80), "Category name", 2), group_name = clean(fd.get("group_name"), 60) || null;
  const sort = Number(clean(fd.get("sort_order"), 5)) || 0, active = fd.get("active") === "on";
  if (Object.keys(e).length) return fail(e);
  if (id) { const b = (await q("select name,group_name,sort_order,active from categories where id=$1", [id]))[0]; await q("update categories set name=$2,group_name=$3,sort_order=$4,active=$5 where id=$1", [id, name, group_name, sort, active]); const ch = diff(b, { name, group_name, sort_order: sort, active }); if (Object.keys(ch).length) await audit(user, "update", "category", id, name, ch); bust(); return { ok: true, message: "Saved." }; }
  let slug = slugify(name), n = 1; while ((await q("select 1 from categories where slug=$1", [slug])).length) slug = `${slugify(name)}-${++n}`;
  const nid = (await q("insert into categories(slug,name,group_name,sort_order,active) values($1,$2,$3,$4,true) returning id", [slug, name, group_name, sort || 99]))[0].id; await audit(user, "create", "category", nid, name); bust(); go("/admin/categories", "saved", name);
}
export async function deleteCategory(fd: FormData) {
  const user = await requireUser(); const id = Number(fd.get("id")); const c = (await q("select name,(select count(*)::int from tests where category_id=$1) n from categories where id=$1", [id]))[0]; if (!c) return;
  if (c.n > 0) go("/admin/categories", "error", `"${c.name}" still has ${c.n} test(s). Move or delete them first.`);
  await q("delete from categories where id=$1", [id]); await audit(user, "delete", "category", id, c.name); bust(); go("/admin/categories", "saved", `${c.name} deleted`);
}

/* ---------------- packages ---------------- */
export async function savePackage(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const id = Number(fd.get("id")) || 0, intent = clean(fd.get("intent"), 10);
  const name = req(e, "name", clean(fd.get("name"), 120), "Package name", 2), description = clean(fd.get("description"), 1500) || null, internal_note = clean(fd.get("internal_note"), 600) || null;
  const labels = fd.getAll("price_label").map((v) => clean(v, 60)), vals = fd.getAll("price_value").map((v) => clean(v, 20)), prices: { label: string; price: number }[] = [];
  vals.forEach((raw, i) => { if (!raw && !labels[i]) return; const pe: Errors = {}; const pv = price(pe, "x", raw, false); if (pe.x || pv == null) { e.prices = "Every price row needs a whole-number price, e.g. 25000."; return; } prices.push({ label: labels[i] ?? "", price: pv }); });
  if (!prices.length && !e.prices) e.prices = "Add at least one price.";
  const testIds = fd.getAll("test").map(Number).filter((n) => Number.isInteger(n) && n > 0), custom = lines(clean(fd.get("custom"), 1500), 20, 100);
  if (Object.keys(e).length) return fail(e);
  const status = intent === "draft" ? "draft" : "published";
  const before = id ? (await q("select name,description,status,internal_note from packages where id=$1", [id]))[0] : undefined; if (id && !before) return { message: "That package no longer exists." };
  const oldPrices = id ? (await q("select label,price from package_prices where package_id=$1 order by sort_order,id", [id])).map((r) => `${r.label ? r.label + ": " : ""}${naira(r.price)}`) : [];
  const oldItems = id ? (await q("select coalesce(i.label,t.name) n from package_items i left join tests t on t.id=i.test_id where i.package_id=$1 order by i.sort_order,i.id", [id])).map((r) => r.n) : [];
  const pid = await tx(async (t) => {
    let pid = id;
    if (id) await t("update packages set name=$2,description=$3,internal_note=$4,status=$5,updated_at=now() where id=$1", [id, name, description, internal_note, status]);
    else { let slug = slugify(name), n = 1; while ((await t("select 1 from packages where slug=$1", [slug])).length) slug = `${slugify(name)}-${++n}`; pid = (await t("insert into packages(slug,name,description,internal_note,status,sort_order) values($1,$2,$3,$4,$5,(select coalesce(max(sort_order),0)+1 from packages)) returning id", [slug, name, description, internal_note, status]))[0].id; }
    const old = new Map((await t("select test_id,label from package_items where package_id=$1 and test_id is not null", [pid])).map((r) => [r.test_id, r.label]));
    await t("delete from package_prices where package_id=$1", [pid]); await t("delete from package_items where package_id=$1", [pid]);
    for (const [i, pr] of prices.entries()) await t("insert into package_prices(package_id,label,price,sort_order) values($1,$2,$3,$4)", [pid, pr.label, pr.price, i]);
    let k = 0; for (const tid of testIds) if ((await t("select 1 from tests where id=$1", [tid])).length) await t("insert into package_items(package_id,test_id,label,sort_order) values($1,$2,$3,$4)", [pid, tid, old.get(tid) ?? null, k++]);
    for (const c of custom) await t("insert into package_items(package_id,test_id,label,sort_order) values($1,null,$2,$3)", [pid, c, k++]);
    return pid;
  });
  const newItems = (await q("select coalesce(i.label,t.name) n from package_items i left join tests t on t.id=i.test_id where i.package_id=$1 order by i.sort_order,i.id", [pid])).map((r) => r.n);
  const changes = diff(before ? { name: before.name, description: before.description, status: before.status, prices: oldPrices, tests: oldItems } : undefined, { name, description, status, prices: prices.map((p) => `${p.label ? p.label + ": " : ""}${naira(p.price)}`), tests: newItems });
  if (!before || Object.keys(changes).length) await audit(user, !before ? "create" : "prices" in changes ? "price_change" : "update", "package", pid, name, changes);
  bust(); go("/admin/packages", "saved", name);
}
export async function deletePackage(fd: FormData) {
  const user = await requireUser(); const id = Number(fd.get("id")); const b = (await q("select name from packages where id=$1", [id]))[0]; if (!b) return;
  await q("delete from packages where id=$1", [id]); await audit(user, "delete", "package", id, b.name); bust(); go("/admin/packages", "deleted", b.name);
}

/* ---------------- services ---------------- */
export async function saveService(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const id = Number(fd.get("id")) || 0;
  const name = req(e, "name", clean(fd.get("name"), 100), "Service name", 2), short = clean(fd.get("short"), 160), description = req(e, "description", clean(fd.get("description"), 1500), "Description", 5);
  const image = clean(fd.get("image"), 40); if (image && !(IMAGE_KEYS as string[]).includes(image)) e.image = "Choose a photo from the list.";
  const points = lines(clean(fd.get("points"), 1500), 10, 160), status = oneOf(e, "status", clean(fd.get("status"), 12), ["published", "draft"] as const, "status"), sort = Number(clean(fd.get("sort_order"), 5)) || 0;
  if (Object.keys(e).length) return fail(e);
  const before = id ? (await q("select name,short,description,points,status,sort_order,image from services where id=$1", [id]))[0] : undefined; if (id && !before) return { message: "That service no longer exists." };
  let sid = id;
  if (id) await q("update services set name=$2,short=$3,description=$4,points=$5::jsonb,status=$6,sort_order=$7,image=$8 where id=$1", [id, name, short, description, JSON.stringify(points), status, sort, image]);
  else sid = (await q("insert into services(slug,name,short,description,points,status,sort_order,image) values($1,$2,$3,$4,$5::jsonb,$6,$7,$8) returning id", [await uniqueSlug("services", name), name, short, description, JSON.stringify(points), status, sort || 99, image]))[0].id;
  const ch = diff(before, { name, short, description, points, status, sort_order: sort || before?.sort_order, image }); if (!before || Object.keys(ch).length) await audit(user, before ? "update" : "create", "service", sid, name, ch);
  bust(); go("/admin/services", "saved", name);
}
export async function deleteService(fd: FormData) {
  const user = await requireUser(); const id = Number(fd.get("id")); const b = (await q("select name from services where id=$1", [id]))[0]; if (!b) return;
  await q("delete from services where id=$1", [id]); await audit(user, "delete", "service", id, b.name); bust(); go("/admin/services", "deleted", b.name);
}

/* ---------------- website content ---------------- */
const HTTPS = /^https:\/\/[^\s]+$/i;
export async function saveContact(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {};
  const phone = clean(fd.get("phone"), 30), wa = digitsOnly(clean(fd.get("whatsapp"), 30)), email = clean(fd.get("email"), 200).toLowerCase();
  if (!/^\+?[\d\s()-]{7,22}$/.test(phone) || digitsOnly(phone).length < 7) e.phone = "Enter a valid telephone number, e.g. +234 805 443 4972.";
  if (wa.length < 10 || wa.length > 15) e.whatsapp = "Enter the WhatsApp number with country code, e.g. 2348068339574.";
  if (email && !isEmail(email)) e.email = "Enter a valid email address.";
  const address = lines(clean(fd.get("address"), 400), 6, 100); if (!address.length) e.address = "Enter the address (one line per row).";
  const hours = lines(clean(fd.get("hours"), 800), 10, 100), social: Record<string, string> = {};
  for (const k of ["facebook", "instagram", "x"]) { social[k] = clean(fd.get(k), 200); if (social[k] && !HTTPS.test(social[k])) e[k] = "Enter the full link, starting with https://"; }
  if (Object.keys(e).length) return fail(e);
  const next = { phone, whatsapp: wa, email, address: address.join("\n"), hours: hours.join("\n"), hours_note: clean(fd.get("hours_note"), 200), facebook: social.facebook, instagram: social.instagram, x: social.x, live: fd.get("live") === "on" ? "true" : "false" };
  const ch = diff(await getSettings(Object.keys(next)), next); await setSettings(next); if (Object.keys(ch).length) await audit(user, "update", "content", null, "Contact details and hours", ch); bust(); return { ok: true, message: "Saved. The website is updated." };
}
export async function saveAbout(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const keys = ["story", "mission", "vision", "values", "team"]; const next: Record<string, string> = {}; for (const k of keys) next["about_" + k] = clean(fd.get(k), 3000);
  const ch = diff(await getSettings(Object.keys(next)), next); await setSettings(next); if (Object.keys(ch).length) await audit(user, "update", "content", null, "About page", Object.fromEntries(Object.keys(ch).map((k) => [k, "edited"]))); bust(); return { ok: true, message: "Saved. The About page is updated." };
}
export async function saveCampaign(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const date = (k: string) => { const v = clean(fd.get(k), 10); if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) e[k] = "Use the date picker (YYYY-MM-DD)."; return v; };
  const start = date("start_date"), end = date("end_date"); if (start && end && end < start) e.end_date = "The end date must be after the start date.";
  const active = fd.get("active") === "on", title = clean(fd.get("title"), 120), body = clean(fd.get("body"), 600); if (active && !title) e.title = "A campaign that is switched on needs a headline.";
  const offers: { label: string; original: number | null; promo: number }[] = [];
  for (const line of lines(clean(fd.get("offers"), 800), 6, 120)) {
    const [label, orig, promo] = line.split("|").map((x) => x.trim()), pe: Errors = {}, po = price(pe, "x", promo ?? "", false), og = orig ? price(pe, "y", orig) : null;
    if (!label || label.length > 30 || pe.x || pe.y || po == null) { e.offers = "Each line must look like:  Men | 81000 | 65000  (label, original price (optional), promotional price)."; break; }
    if (og != null && po > og) { e.offers = `“${label}”: the promotional price cannot be higher than the original price.`; break; }
    offers.push({ label, original: og, promo: po });
  }
  if (Object.keys(e).length) return fail(e);
  const next = { active, start_date: start, end_date: end, eyebrow: clean(fd.get("eyebrow"), 40), title, highlight: clean(fd.get("highlight"), 30), body, list_title: clean(fd.get("list_title"), 80), items: lines(clean(fd.get("items"), 1200), 16, 80), cta_label: clean(fd.get("cta_label"), 60), badge: clean(fd.get("badge"), 40), offers, extras_title: clean(fd.get("extras_title"), 80), extras: lines(clean(fd.get("extras"), 800), 10, 80), notes: lines(clean(fd.get("notes"), 800), 4, 200), validity: clean(fd.get("validity"), 200) };
  const b = (await q("select active,start_date,end_date,eyebrow,title,highlight,body,list_title,items,cta_label,badge,offers,extras_title,extras,notes,validity from campaign where id=1"))[0];
  const os = (arr: { label: string; original: number | null; promo: number }[] | undefined) => (arr ?? []).map((o) => `${o.label}: ${o.original != null ? naira(o.original) + " → " : ""}${naira(o.promo)}`);
  await q("insert into campaign(id,active,start_date,end_date,eyebrow,title,highlight,body,list_title,items,cta_label,badge,offers,extras_title,extras,notes,validity) values(1,$1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12::jsonb,$13,$14::jsonb,$15::jsonb,$16) on conflict (id) do update set active=$1,start_date=$2,end_date=$3,eyebrow=$4,title=$5,highlight=$6,body=$7,list_title=$8,items=$9::jsonb,cta_label=$10,badge=$11,offers=$12::jsonb,extras_title=$13,extras=$14::jsonb,notes=$15::jsonb,validity=$16", [next.active, next.start_date, next.end_date, next.eyebrow, next.title, next.highlight, next.body, next.list_title, JSON.stringify(next.items), next.cta_label, next.badge, JSON.stringify(next.offers), next.extras_title, JSON.stringify(next.extras), JSON.stringify(next.notes), next.validity]);
  const ch = diff(b ? { ...b, offers: os(b.offers) } : undefined, { ...next, offers: os(next.offers) }); if (Object.keys(ch).length) await audit(user, offers.some((o, i) => JSON.stringify(o) !== JSON.stringify((b?.offers ?? [])[i])) ? "price_change" : "update", "content", 1, "Seasonal campaign", ch); bust(); return { ok: true, message: active ? "Saved. The campaign is showing on the home page." : "Saved. The campaign is switched off." };
}
export async function saveFaq(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const id = Number(fd.get("id")) || 0;
  const question = req(e, "question", clean(fd.get("question"), 200), "Question", 5), answer = req(e, "answer", clean(fd.get("answer"), 1500), "Answer", 2), status = oneOf(e, "status", clean(fd.get("status"), 12) || "published", ["published", "draft"] as const, "status"), sort = Number(clean(fd.get("sort_order"), 5)) || 0;
  if (Object.keys(e).length) return fail(e);
  if (id) { const b = (await q("select question,answer,status,sort_order from faqs where id=$1", [id]))[0]; await q("update faqs set question=$2,answer=$3,status=$4,sort_order=$5 where id=$1", [id, question, answer, status, sort]); const ch = diff(b, { question, answer, status, sort_order: sort }); if (Object.keys(ch).length) await audit(user, "update", "faq", id, question, ch); bust(); return { ok: true, message: "Saved." }; }
  const nid = (await q("insert into faqs(question,answer,status,sort_order) values($1,$2,$3,(select coalesce(max(sort_order),0)+1 from faqs)) returning id", [question, answer, status]))[0].id; await audit(user, "create", "faq", nid, question); bust(); go("/admin/faqs", "saved", "Question added");
}
export async function deleteFaq(fd: FormData) { const user = await requireUser(); const id = Number(fd.get("id")); const b = (await q("select question from faqs where id=$1", [id]))[0]; if (!b) return; await q("delete from faqs where id=$1", [id]); await audit(user, "delete", "faq", id, b.question); bust(); go("/admin/faqs", "saved", "Question deleted"); }

/* ---------------- users ---------------- */
const pwCheck = (e: Errors, key: string, pw: string) => { if (pw.length < 10) e[key] = "Use at least 10 characters."; else if (!/[a-z]/i.test(pw) || !/\d/.test(pw)) e[key] = "Include letters and at least one number."; };
export async function createUser(_: State, fd: FormData): Promise<State> {
  const user = await requireUser("owner"); const e: Errors = {}; const email = clean(fd.get("email"), 200).toLowerCase(), name = req(e, "name", clean(fd.get("name"), 80), "Name", 2), pw = String(fd.get("password") ?? "").slice(0, 200);
  const role = oneOf(e, "role", clean(fd.get("role"), 10), ["owner", "editor"] as const, "role"); if (!isEmail(email)) e.email = "Enter a valid email address."; pwCheck(e, "password", pw);
  if (!e.email && (await q("select 1 from users where lower(email)=$1", [email])).length) e.email = "That email already has an account.";
  if (Object.keys(e).length) return fail(e);
  const nid = (await q("insert into users(email,name,role,password_hash) values($1,$2,$3,$4) returning id", [email, name, role, await hashPassword(pw)]))[0].id; await audit(user, "create", "user", nid, email, { role }); return { ok: true, message: `Account created for ${email}. Share the password with them privately.` };
}
export async function setUserActive(fd: FormData) {
  const user = await requireUser("owner"); const id = Number(fd.get("id")), active = fd.get("active") === "1"; if (id === user.id) return go("/admin/users", "error", "You cannot disable your own account.");
  const b = (await q("select email from users where id=$1", [id]))[0]; if (!b) return; await q("update users set active=$2 where id=$1", [id, active]); if (!active) await q("delete from sessions where user_id=$1", [id]);
  await audit(user, active ? "enable" : "disable", "user", id, b.email); go("/admin/users", "saved", `${b.email} ${active ? "enabled" : "disabled"}`);
}
export async function resetUserPassword(_: State, fd: FormData): Promise<State> {
  const user = await requireUser("owner"); const e: Errors = {}; const id = Number(fd.get("id")), pw = String(fd.get("password") ?? "").slice(0, 200); pwCheck(e, "password", pw); if (Object.keys(e).length) return fail(e, e.password);
  const b = (await q("select email from users where id=$1", [id]))[0]; if (!b) return { message: "User not found." };
  await q("update users set password_hash=$2, failed_count=0, locked_until=null where id=$1", [id, await hashPassword(pw)]); await q("delete from sessions where user_id=$1", [id]); await audit(user, "password_reset", "user", id, b.email); return { ok: true, message: "Password changed. They must sign in again." };
}
export async function changeOwnPassword(_: State, fd: FormData): Promise<State> {
  const user = await requireUser(); const e: Errors = {}; const cur = String(fd.get("current") ?? ""), pw = String(fd.get("password") ?? "").slice(0, 200), again = String(fd.get("again") ?? "");
  const row = (await q("select password_hash from users where id=$1", [user.id]))[0]; if (!(await verifyPassword(cur, row.password_hash))) e.current = "That is not your current password.";
  pwCheck(e, "password", pw); if (!e.password && pw !== again) e.again = "The two passwords do not match."; if (Object.keys(e).length) return fail(e);
  await q("update users set password_hash=$2 where id=$1", [user.id, await hashPassword(pw)]); await audit(user, "password_change", "user", user.id, user.email); return { ok: true, message: "Password changed." };
}

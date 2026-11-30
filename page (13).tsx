import Link from "next/link";
import { q } from "@/lib/db";
import { ActionForm } from "@/components/admin/ui";
import { quickPrice } from "../../actions";
import { naira } from "@/lib/validate";
const PER = 25;
const STATUS: Record<string, string> = { published: "Live", draft: "Draft", inactive: "Off" };
export default async function Tests({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; status?: string; page?: string; saved?: string; deleted?: string }> }) {
  const sp = await searchParams, term = (sp.q ?? "").trim().slice(0, 80), cat = Number(sp.cat) || 0, st = ["published", "draft", "inactive"].includes(sp.status ?? "") ? sp.status! : "", page = Math.max(1, Number(sp.page) || 1);
  const where = ["($1 = '' or t.name ilike '%' || $1 || '%')", "($2 = 0 or t.category_id = $2)", "($3 = '' or t.status = $3)"].join(" and ");
  const total = Number((await q(`select count(*)::int c from tests t where ${where}`, [term, cat, st]))[0].c);
  const rows = await q(`select t.id,t.name,t.price,t.status,t.availability,t.price_updated_at is null as initial, c.name as cat from tests t join categories c on c.id=t.category_id where ${where} order by c.sort_order, t.sort_order, t.name limit ${PER} offset ${(page - 1) * PER}`, [term, cat, st]);
  const cats = await q("select id,name from categories order by sort_order,name");
  const link = (p: number) => `/admin/tests?${new URLSearchParams({ ...(term && { q: term }), ...(cat && { cat: String(cat) }), ...(st && { status: st }), page: String(p) })}`;
  return (
    <>
      <div className="adm-row"><h1 className="adm-h1">Tests &amp; prices</h1><Link href="/admin/tests/new" className="btn btn-green adm-btn">Add test</Link></div>
      {sp.saved && <p className="adm-msg ok">Saved: {sp.saved}. The public website is updated.</p>}{sp.deleted && <p className="adm-msg ok">Deleted: {sp.deleted}.</p>}
      <form className="adm-filter" method="get">
        <input name="q" defaultValue={term} type="search" placeholder="Search tests…" className="input" aria-label="Search tests" />
        <select name="cat" defaultValue={cat || ""} className="input" aria-label="Category"><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select name="status" defaultValue={st} className="input" aria-label="Status"><option value="">Any status</option><option value="published">Live</option><option value="draft">Draft</option><option value="inactive">Switched off</option></select>
        <button className="btn btn-navy adm-btn" type="submit">Search</button>
      </form>
      <p className="adm-hint">{total} test{total === 1 ? "" : "s"}. Type a new price and press Save to update it straight away.</p>
      <ul className="adm-list">{rows.map((t) => (
        <li key={t.id}>
          <div className="adm-li-head"><Link href={`/admin/tests/${t.id}`} className="adm-li-name">{t.name}</Link><span className={`adm-badge ${t.status}`}>{STATUS[t.status]}</span></div>
          <p className="adm-hint">{t.cat}{t.initial ? " · initial price from printed list" : ""}{t.availability !== "available" ? " · " + t.availability.replace("_", " ") : ""}</p>
          <ActionForm action={quickPrice} className="adm-quick"><input type="hidden" name="id" value={t.id} />
            <span className="adm-naira" aria-hidden="true">₦</span><input name="price" inputMode="numeric" defaultValue={t.price ?? ""} aria-label={`Price for ${t.name}`} className="input" placeholder="Price" />
            <button className="btn btn-green adm-btn" type="submit">Save</button></ActionForm>
          <Link href={`/admin/tests/${t.id}`} className="adm-link">Edit details · {t.price != null ? naira(t.price) : "no price"}</Link>
        </li>))}
      </ul>
      {!rows.length && <p className="adm-hint">No tests match. <Link href="/admin/tests" className="adm-link">Clear filters</Link></p>}
      <div className="adm-pager">{page > 1 && <Link href={link(page - 1)} className="btn btn-ghost adm-btn">Previous</Link>}{page * PER < total && <Link href={link(page + 1)} className="btn btn-ghost adm-btn">Next</Link>}</div>
    </>
  );
}

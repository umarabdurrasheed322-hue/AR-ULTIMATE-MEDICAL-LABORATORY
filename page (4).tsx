import Link from "next/link";
import { q } from "@/lib/db";
import { naira } from "@/lib/validate";
export default async function Packages({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const sp = await searchParams;
  const rows = await q("select p.id,p.name,p.status, (select count(*)::int from package_items i where i.package_id=p.id) n, (select string_agg(case when label<>'' then label || ': ' else '' end || price::text, ' · ' order by sort_order,id) from package_prices x where x.package_id=p.id) prices from packages p order by sort_order,id");
  return (
    <>
      <div className="adm-row"><h1 className="adm-h1">Screening packages</h1><Link href="/admin/packages/new" className="btn btn-green adm-btn">Add package</Link></div>
      {sp.saved && <p className="adm-msg ok">Saved: {sp.saved}. The public website is updated.</p>}{sp.deleted && <p className="adm-msg ok">Deleted: {sp.deleted}.</p>}
      <ul className="adm-list">{rows.map((p) => (
        <li key={p.id}><div className="adm-li-head"><Link href={`/admin/packages/${p.id}`} className="adm-li-name">{p.name}</Link><span className={`adm-badge ${p.status}`}>{p.status === "published" ? "Live" : "Draft"}</span></div>
          <p className="adm-hint">{p.n} included test{p.n === 1 ? "" : "s"}</p>
          <p className="font-semibold text-navy">{(p.prices as string).replace(/(\d+)/g, (m) => naira(Number(m)))}</p>
          <Link href={`/admin/packages/${p.id}`} className="btn btn-ghost adm-btn mt-2">Edit package</Link></li>))}
      </ul>
    </>
  );
}

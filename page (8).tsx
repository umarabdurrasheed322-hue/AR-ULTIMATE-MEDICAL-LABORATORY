import Link from "next/link";
import { q } from "@/lib/db";
export default async function Services({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const sp = await searchParams; const rows = await q("select id,name,short,status from services order by sort_order,id");
  return (<>
    <div className="adm-row"><h1 className="adm-h1">Services</h1><Link href="/admin/services/new" className="btn btn-green adm-btn">Add service</Link></div>
    {sp.saved && <p className="adm-msg ok">Saved: {sp.saved}. The public website is updated.</p>}{sp.deleted && <p className="adm-msg ok">Deleted: {sp.deleted}.</p>}
    <ul className="adm-list">{rows.map((s) => <li key={s.id}><div className="adm-li-head"><Link href={`/admin/services/${s.id}`} className="adm-li-name">{s.name}</Link><span className={`adm-badge ${s.status}`}>{s.status === "published" ? "Live" : "Draft"}</span></div><p className="adm-hint">{s.short}</p><Link href={`/admin/services/${s.id}`} className="btn btn-ghost adm-btn mt-2">Edit</Link></li>)}</ul>
  </>);
}

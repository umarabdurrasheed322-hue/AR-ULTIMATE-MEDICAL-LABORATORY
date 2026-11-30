import Link from "next/link";
import { q } from "@/lib/db";
import { History } from "@/components/admin/history";
export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const sp = await searchParams;
  const c = (await q("select (select count(*)::int from tests where status='published') pub,(select count(*)::int from tests where status='draft') draft,(select count(*)::int from tests where status='inactive') inactive,(select count(*)::int from packages where status='published') pk,(select count(*)::int from categories) cats,(select count(*)::int from services where status='published') svc"))[0];
  const recent = await q("select a.*, to_char(at at time zone 'Africa/Lagos','DD Mon, HH24:MI') as when_text from audit_log a where action <> 'login' order by at desc limit 6");
  const tiles: [string, number, string][] = [["Live tests", c.pub, "/admin/tests?status=published"], ["Drafts", c.draft, "/admin/tests?status=draft"], ["Switched off", c.inactive, "/admin/tests?status=inactive"], ["Live packages", c.pk, "/admin/packages"], ["Categories", c.cats, "/admin/categories"], ["Live services", c.svc, "/admin/services"]];
  return (
    <>
      <h1 className="adm-h1">Dashboard</h1>
      {sp.denied && <p className="adm-msg bad">That area is for the owner account only.</p>}
      <div className="adm-actions"><Link href="/admin/tests" className="btn btn-green adm-btn">Change a price</Link><Link href="/admin/tests/new" className="btn btn-ghost adm-btn">Add a test</Link><Link href="/admin/packages" className="btn btn-ghost adm-btn">Packages</Link></div>
      <ul className="adm-tiles">{tiles.map(([l, n, h]) => <li key={l}><Link href={h}><b>{n}</b><span>{l}</span></Link></li>)}</ul>
      <h2 className="adm-h2">Latest changes</h2><History rows={recent as never} /><Link href="/admin/history" className="adm-link mt-3 inline-block">See all history</Link>
    </>
  );
}

import Link from "next/link";
import { q } from "@/lib/db";
import { History } from "@/components/admin/history";
const TYPES: [string, string][] = [["", "Everything"], ["price", "Price changes"], ["test", "Tests"], ["package", "Packages"], ["content", "Content"], ["user", "Users"]];
export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ t?: string; page?: string }> }) {
  const sp = await searchParams, t = TYPES.some(([k]) => k === sp.t) ? sp.t ?? "" : "", page = Math.max(1, Number(sp.page) || 1), per = 30;
  const w = t === "price" ? "action='price_change'" : t ? `entity='${t}'` : "action <> 'login'";
  const rows = await q(`select a.*, to_char(at at time zone 'Africa/Lagos','DD Mon YYYY, HH24:MI') as when_text from audit_log a where ${w} order by at desc limit ${per + 1} offset ${(page - 1) * per}`);
  const u = (p: number) => `/admin/history?${new URLSearchParams({ ...(t && { t }), page: String(p) })}`;
  return (<>
    <h1 className="adm-h1">Change history</h1><p className="adm-hint">Every price and content change is recorded with who made it and when.</p>
    <nav className="adm-chips" aria-label="Filter">{TYPES.map(([k, l]) => <Link key={k} href={k ? `/admin/history?t=${k}` : "/admin/history"} aria-current={t === k ? "true" : undefined}>{l}</Link>)}</nav>
    <History rows={rows.slice(0, per) as never} />
    <div className="adm-pager">{page > 1 && <Link href={u(page - 1)} className="btn btn-ghost adm-btn">Newer</Link>}{rows.length > per && <Link href={u(page + 1)} className="btn btn-ghost adm-btn">Older</Link>}</div>
  </>);
}

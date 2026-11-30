import { naira } from "@/lib/validate";
type Row = { id: number; when_text: string; user_email: string; action: string; entity: string; entity_name: string; changes: Record<string, { from: unknown; to: unknown } | unknown> | null };
const LABEL: Record<string, string> = { price_change: "Price changed", update: "Edited", create: "Added", delete: "Deleted", status: "Status changed", login: "Signed in", import: "Imported", enable: "Enabled", disable: "Disabled", password_reset: "Password reset", password_change: "Password changed" };
const show = (k: string, v: unknown) => v == null || v === "" ? "empty" : k === "price" && typeof v === "number" ? naira(v) : Array.isArray(v) ? v.join(", ") || "none" : String(v).slice(0, 90);
export function History({ rows }: { rows: Row[] }) {
  if (!rows.length) return <p className="adm-hint">No changes yet.</p>;
  return (
    <ul className="adm-hist">{rows.map((r) => (
      <li key={r.id}>
        <p><b>{LABEL[r.action] ?? r.action}</b> · {r.entity}{r.entity_name ? `: ${r.entity_name}` : ""}</p>
        {r.changes && Object.entries(r.changes).filter(([, v]) => v && typeof v === "object" && "to" in (v as object)).map(([k, v]) => { const d = v as { from: unknown; to: unknown }; return <p key={k} className="adm-chg"><span>{k.replace(/_/g, " ")}</span> {show(k, d.from)} <i>→</i> <strong>{show(k, d.to)}</strong></p>; })}
        <p className="adm-hint">{r.when_text} · {r.user_email}</p>
      </li>))}
    </ul>
  );
}

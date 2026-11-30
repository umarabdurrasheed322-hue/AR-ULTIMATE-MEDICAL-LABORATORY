import Link from "next/link";
import { notFound } from "next/navigation";
import { q } from "@/lib/db";
import { ActionForm, Field, Submit, ConfirmButton } from "@/components/admin/ui";
import { History } from "@/components/admin/history";
import { savePackage, deletePackage } from "../../../actions";
import { naira } from "@/lib/validate";
export default async function EditPackage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const isNew = id === "new", pid = Number(id);
  const p = isNew ? null : (await q("select * from packages where id=$1", [pid]))[0]; if (!isNew && !p) notFound();
  const prices = isNew ? [{ label: "", price: "" }] : await q("select label,price from package_prices where package_id=$1 order by sort_order,id", [pid]);
  const items = isNew ? [] : await q("select test_id,label from package_items where package_id=$1 order by sort_order,id", [pid]);
  const picked = new Set(items.filter((i) => i.test_id).map((i) => i.test_id)), custom = items.filter((i) => !i.test_id).map((i) => i.label);
  const tests = await q("select t.id,t.name,t.price,c.name as cat from tests t join categories c on c.id=t.category_id order by c.sort_order,t.sort_order,t.name");
  const groups = [...new Set(tests.map((t) => t.cat))];
  const rows = [...prices, { label: "", price: "" }];
  const hist = isNew ? [] : await q("select a.*, to_char(at at time zone 'Africa/Lagos','DD Mon YYYY, HH24:MI') as when_text from audit_log a where entity='package' and entity_id=$1 order by at desc limit 12", [pid]);
  return (
    <>
      <Link href="/admin/packages" className="adm-link">← All packages</Link>
      <h1 className="adm-h1">{isNew ? "Add a package" : p!.name}</h1>
      <ActionForm action={savePackage} className="adm-form">
        {!isNew && <input type="hidden" name="id" value={p!.id} />}
        <Field name="name" label="Package name"><input id="name" name="name" defaultValue={p?.name ?? ""} className="input" required /></Field>
        <Field name="description" label="Description (optional)"><textarea id="description" name="description" defaultValue={p?.description ?? ""} className="input" rows={2} /></Field>
        <fieldset className="adm-fieldset"><legend>Package price(s)</legend>
          <p className="adm-hint">Most packages have one price (leave the label empty). Use a label for options, e.g. “For women”. A spare empty row is always available to add another.</p>
          {rows.map((r, i) => <div key={i} className="adm-two"><input name="price_label" defaultValue={r.label} className="input" placeholder="Label (optional)" aria-label={`Price label ${i + 1}`} /><input name="price_value" defaultValue={r.price} inputMode="numeric" className="input" placeholder="₦ price" aria-label={`Price ${i + 1}`} /></div>)}
          <Field name="prices" label=""><span /></Field>
        </fieldset>
        <fieldset className="adm-fieldset"><legend>Included tests <span className="adm-hint">({picked.size} selected)</span></legend>
          <p className="adm-hint">Tick tests from the catalogue. Their individual prices are edited in Tests &amp; prices.</p>
          {groups.map((g) => { const list = tests.filter((t) => t.cat === g); return (
            <details key={g} className="adm-acc" open={list.some((t) => picked.has(t.id))}><summary>{g} <span className="adm-hint">({list.filter((t) => picked.has(t.id)).length}/{list.length})</span></summary>
              {list.map((t) => <label key={t.id} className="adm-check"><input type="checkbox" name="test" value={t.id} defaultChecked={picked.has(t.id)} /> {t.name} <span className="adm-hint">{naira(t.price)}</span></label>)}</details>); })}
          <Field name="custom" label="Other items not in the catalogue (one per line)"><textarea id="custom" name="custom" defaultValue={custom.join("\n")} className="input" rows={2} /></Field>
        </fieldset>
        <Field name="internal_note" label="Internal note (staff only)"><textarea id="internal_note" name="internal_note" defaultValue={p?.internal_note ?? ""} className="input" rows={2} /></Field>
        <div className="adm-sticky"><Submit intent="publish">Save &amp; publish</Submit><Submit intent="draft" kind="ghost">Save as draft</Submit></div>
        <p className="adm-hint">“Save as draft” hides the package from the website (use this to deactivate it).</p>
      </ActionForm>
      {!isNew && <section className="adm-danger"><form action={deletePackage}><input type="hidden" name="id" value={p!.id} /><ConfirmButton message={`Delete the package “${p!.name}” permanently?`}>Delete package</ConfirmButton></form><h2 className="adm-h2">Change history</h2><History rows={hist as never} /></section>}
    </>
  );
}

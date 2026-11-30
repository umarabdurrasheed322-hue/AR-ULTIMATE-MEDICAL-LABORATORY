import Link from "next/link";
import { notFound } from "next/navigation";
import { q } from "@/lib/db";
import { ActionForm, Field, Submit, ConfirmButton } from "@/components/admin/ui";
import { History } from "@/components/admin/history";
import { saveTest, setTestStatus, deleteTest } from "../../../actions";
export default async function EditTest({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ updated?: string }> }) {
  const { id } = await params; const isNew = id === "new", tid = Number(id);
  const t = isNew ? null : (await q("select * from tests where id=$1", [tid]))[0]; if (!isNew && !t) notFound();
  const cats = await q("select id,name from categories order by sort_order,name");
  const hist = isNew ? [] : await q("select a.*, to_char(at at time zone 'Africa/Lagos','DD Mon YYYY, HH24:MI') as when_text from audit_log a where entity='test' and entity_id=$1 order by at desc limit 12", [tid]);
  return (
    <>
      <Link href="/admin/tests" className="adm-link">← All tests</Link>
      <h1 className="adm-h1">{isNew ? "Add a test" : t!.name}</h1>
      {!isNew && <p className="adm-hint">Status: <span className={`adm-badge ${t!.status}`}>{t!.status === "published" ? "Live on website" : t!.status === "draft" ? "Draft (hidden)" : "Switched off (hidden)"}</span>{t!.price_updated_at ? "" : " · Initial price from the printed price list"}</p>}
      <ActionForm action={saveTest} className="adm-form">
        {!isNew && <input type="hidden" name="id" value={t!.id} />}
        <Field name="name" label="Test name"><input id="name" name="name" defaultValue={t?.name ?? ""} className="input" maxLength={160} required /></Field>
        <div className="adm-two">
          <Field name="price" label="Price (₦)" hint="Whole naira, e.g. 4500. Leave empty to show “ask for price”."><input id="price" name="price" inputMode="numeric" defaultValue={t?.price ?? ""} className="input" /></Field>
          <Field name="category_id" label="Category"><select id="category_id" name="category_id" defaultValue={t?.category_id ?? cats[0]?.id} className="input">{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        </div>
        <Field name="availability" label="Availability"><select id="availability" name="availability" defaultValue={t?.availability ?? "available"} className="input"><option value="available">Available</option><option value="unavailable">Temporarily unavailable</option><option value="on_request">On request (ask the laboratory)</option></select></Field>
        <Field name="description" label="Description (optional)" hint="Only add text the laboratory has confirmed."><textarea id="description" name="description" defaultValue={t?.description ?? ""} className="input" rows={3} /></Field>
        <Field name="includes" label="Included components (one per line, optional)" hint="For panels such as Liver Function Test."><textarea id="includes" name="includes" defaultValue={(t?.includes ?? []).join("\n")} className="input" rows={4} /></Field>
        <Field name="preparation" label="Preparation instructions (only if medically verified)"><textarea id="preparation" name="preparation" defaultValue={t?.preparation ?? ""} className="input" rows={3} /></Field>
        <Field name="notes" label="Additional notes shown to visitors (optional)"><textarea id="notes" name="notes" defaultValue={t?.notes ?? ""} className="input" rows={2} /></Field>
        <Field name="internal_note" label="Internal note (staff only, never shown publicly)"><textarea id="internal_note" name="internal_note" defaultValue={t?.internal_note ?? ""} className="input" rows={2} /></Field>
        <div className="adm-sticky"><Submit intent="publish">Save &amp; publish</Submit><Submit intent="draft" kind="ghost">Save as draft</Submit></div>
        <p className="adm-hint">“Save &amp; publish” puts the test and its price on the website now. “Save as draft” keeps it hidden from visitors.</p>
      </ActionForm>
      {!isNew && <section className="adm-danger">
        <h2 className="adm-h2">Other actions</h2>
        <div className="adm-actions">
          <form action={setTestStatus}><input type="hidden" name="id" value={t!.id} /><input type="hidden" name="status" value={t!.status === "inactive" ? "published" : "inactive"} /><ConfirmButton kind="ghost" message={t!.status === "inactive" ? "Switch this test back on and show it on the website?" : "Switch this test off? It will disappear from the website but stay here."}>{t!.status === "inactive" ? "Switch back on" : "Switch off (deactivate)"}</ConfirmButton></form>
          <form action={deleteTest}><input type="hidden" name="id" value={t!.id} /><ConfirmButton message={`Delete “${t!.name}” permanently? This cannot be undone. (Switching it off is safer.)`}>Delete permanently</ConfirmButton></form>
        </div>
        <h2 className="adm-h2">Change history</h2><History rows={hist as never} />
      </section>}
    </>
  );
}

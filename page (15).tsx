import { q } from "@/lib/db";
import { ActionForm, Field, Submit, ConfirmButton } from "@/components/admin/ui";
import { saveFaq, deleteFaq } from "../../actions";
export default async function Faqs({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const sp = await searchParams; const rows = await q("select * from faqs order by sort_order,id");
  return (<>
    <h1 className="adm-h1">FAQs</h1>{sp.saved && <p className="adm-msg ok">{sp.saved}</p>}
    <section className="adm-card"><h2 className="adm-h2">Add a question</h2><ActionForm action={saveFaq} className="adm-form"><input type="hidden" name="id" value="0" />
      <Field name="question" label="Question" id="nq"><input id="nq" name="question" className="input" /></Field><Field name="answer" label="Answer" id="na"><textarea id="na" name="answer" className="input" rows={3} /></Field><Submit>Add</Submit></ActionForm></section>
    <ul className="adm-list">{rows.map((f) => <li key={f.id}><ActionForm action={saveFaq} className="adm-form"><input type="hidden" name="id" value={f.id} />
      <Field name="question" label="Question" id={`q${f.id}`}><input id={`q${f.id}`} name="question" defaultValue={f.question} className="input" /></Field>
      <Field name="answer" label="Answer" id={`a${f.id}`}><textarea id={`a${f.id}`} name="answer" defaultValue={f.answer} className="input" rows={3} /></Field>
      <div className="adm-two"><Field name="status" label="Status" id={`s${f.id}`}><select id={`s${f.id}`} name="status" defaultValue={f.status} className="input"><option value="published">Live</option><option value="draft">Hidden</option></select></Field><Field name="sort_order" label="Order" id={`o${f.id}`}><input id={`o${f.id}`} name="sort_order" inputMode="numeric" defaultValue={f.sort_order} className="input" /></Field></div>
      <Submit>Save</Submit></ActionForm><form action={deleteFaq} className="mt-2"><input type="hidden" name="id" value={f.id} /><ConfirmButton message="Delete this question?">Delete</ConfirmButton></form></li>)}</ul>
  </>);
}

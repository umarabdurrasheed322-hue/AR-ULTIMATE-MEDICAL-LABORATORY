import { q } from "@/lib/db";
import { ActionForm, Field, Submit, ConfirmButton } from "@/components/admin/ui";
import { saveCategory, deleteCategory } from "../../actions";
export default async function Categories({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const rows = await q("select c.*, (select count(*)::int from tests t where t.category_id=c.id) n from categories c order by sort_order, name");
  return (
    <>
      <h1 className="adm-h1">Categories</h1>
      {sp.saved && <p className="adm-msg ok">Saved: {sp.saved}</p>}{sp.error && <p className="adm-msg bad">{sp.error}</p>}
      <section className="adm-card"><h2 className="adm-h2">Add a category</h2>
        <ActionForm action={saveCategory} className="adm-form"><input type="hidden" name="id" value="0" />
          <Field name="name" label="Name" id="new-name"><input id="new-name" name="name" className="input" required /></Field>
          <Field name="group_name" label="Group (optional)" id="new-group" hint="e.g. Microbiology groups several categories together on the website."><input id="new-group" name="group_name" className="input" /></Field>
          <Submit>Add category</Submit></ActionForm></section>
      <ul className="adm-list">{rows.map((c) => (
        <li key={c.id}><ActionForm action={saveCategory} className="adm-form"><input type="hidden" name="id" value={c.id} />
          <Field name="name" label={`Name (${c.n} test${c.n === 1 ? "" : "s"})`} id={`n${c.id}`}><input id={`n${c.id}`} name="name" defaultValue={c.name} className="input" required /></Field>
          <div className="adm-two"><Field name="group_name" label="Group" id={`g${c.id}`}><input id={`g${c.id}`} name="group_name" defaultValue={c.group_name ?? ""} className="input" /></Field>
            <Field name="sort_order" label="Order" id={`o${c.id}`}><input id={`o${c.id}`} name="sort_order" inputMode="numeric" defaultValue={c.sort_order} className="input" /></Field></div>
          <label className="adm-check"><input type="checkbox" name="active" defaultChecked={c.active} /> Show on website</label>
          <Submit>Save</Submit></ActionForm>
          <form action={deleteCategory} className="mt-2"><input type="hidden" name="id" value={c.id} /><ConfirmButton message={`Delete the category “${c.name}”?`}>Delete</ConfirmButton></form></li>))}
      </ul>
    </>
  );
}
